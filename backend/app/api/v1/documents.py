import uuid
from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.api.v1.dependencies import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models.document import Document
from app.models.membership import Membership
from app.models.user import User
from app.schemas.document import DocumentListResponse, DocumentResponse
from app.services.document_processing import extract_text
from app.services.document_indexing import index_document
from app.services.image_understanding import describe_image

router = APIRouter(prefix="/documents", tags=["Documents"])
ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt", ".png", ".jpg", ".jpeg", ".webp"}
MAX_FILE_SIZE = 20 * 1024 * 1024
CHUNK_SIZE = 1024 * 1024


def current_organization_id(db: Session, user: User):
    membership = db.query(Membership).filter(Membership.user_id == user.id).order_by(Membership.id.asc()).first()
    if membership is None:
        raise HTTPException(status_code=404, detail="No workspace found for this account")
    return membership.organization_id


def to_response(document: Document) -> DocumentResponse:
    return DocumentResponse(
        id=str(document.id),
        original_filename=document.original_filename,
        content_type=document.content_type,
        file_extension=document.file_extension,
        file_size=document.file_size,
        status=document.status,
        extracted_characters=len(document.extracted_text or ""),
        created_at=document.created_at,
        updated_at=document.updated_at,
    )


@router.post("", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: Annotated[UploadFile, File(...)],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    extension = Path(file.filename or "").suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Only PDF, DOCX and TXT files are supported")

    organization_id = current_organization_id(db, current_user)
    storage_dir = Path(settings.DOCUMENT_STORAGE_DIR).resolve() / str(organization_id)
    storage_dir.mkdir(parents=True, exist_ok=True)
    document_id = uuid.uuid4()
    stored_filename = f"{document_id}{extension}"
    destination = storage_dir / stored_filename
    size = 0

    try:
        with destination.open("wb") as output:
            while chunk := await file.read(CHUNK_SIZE):
                size += len(chunk)
                if size > MAX_FILE_SIZE:
                    raise HTTPException(status_code=413, detail="File exceeds the 20 MB upload limit")
                output.write(chunk)
        if size == 0:
            raise HTTPException(status_code=400, detail="The uploaded file is empty")

        extracted = await describe_image(destination) if extension in {".png", ".jpg", ".jpeg", ".webp"} else extract_text(destination, extension)
        document = Document(
            id=document_id,
            organization_id=organization_id,
            uploaded_by_id=current_user.id,
            original_filename=Path(file.filename or "document").name[:255],
            stored_filename=stored_filename,
            content_type=file.content_type or "application/octet-stream",
            file_extension=extension,
            file_size=size,
            storage_path=str(destination),
            extracted_text=extracted,
            status="processing" if extracted.strip() else "needs_review",
        )
        db.add(document)
        db.commit()
        db.refresh(document)

        if extracted.strip():
            try:
                chunk_count = await index_document(db, document)
                document.status = "indexed" if chunk_count else "needs_review"
                document.processing_error = None
            except Exception as indexing_error:
                # Keep the uploaded file and extracted text even if embedding generation fails.
                document.status = "embedding_failed"
                document.processing_error = str(indexing_error)[:1000]
            db.commit()
            db.refresh(document)

        return to_response(document)
    except HTTPException:
        destination.unlink(missing_ok=True)
        raise
    except Exception as exc:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=f"Could not process this document: {str(exc)[:180]}")
    finally:
        await file.close()


@router.get("", response_model=DocumentListResponse)
def list_documents(
    q: str | None = Query(default=None, max_length=150),
    document_status: str | None = Query(default=None, alias="status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    organization_id = current_organization_id(db, current_user)
    query = db.query(Document).filter(Document.organization_id == organization_id)
    if q:
        query = query.filter(Document.original_filename.ilike(f"%{q}%"))
    if document_status:
        query = query.filter(Document.status == document_status)
    total = query.count()
    items = query.order_by(Document.created_at.desc()).offset(skip).limit(limit).all()
    return DocumentListResponse(items=[to_response(item) for item in items], total=total)


@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    organization_id = current_organization_id(db, current_user)
    document = db.query(Document).filter(Document.id == document_id, Document.organization_id == organization_id).first()
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    return to_response(document)


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    organization_id = current_organization_id(db, current_user)
    document = db.query(Document).filter(Document.id == document_id, Document.organization_id == organization_id).first()
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    Path(document.storage_path).unlink(missing_ok=True)
    db.delete(document)
    db.commit()

@router.post("/{document_id}/reindex", response_model=DocumentResponse)
async def reindex_document(
    document_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Rebuild a document's NVIDIA embeddings without deleting its source file or text."""
    organization_id = current_organization_id(db, current_user)
    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.organization_id == organization_id,
        )
        .first()
    )
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found")
    if not (document.extracted_text or "").strip():
        raise HTTPException(status_code=422, detail="Document has no extracted text to index")

    document.status = "processing"
    document.processing_error = None
    db.commit()

    try:
        chunk_count = await index_document(db, document)
        document.status = "indexed" if chunk_count else "needs_review"
        document.processing_error = None
        db.commit()
        db.refresh(document)
        return to_response(document)
    except Exception as exc:
        db.rollback()
        document = (
            db.query(Document)
            .filter(
                Document.id == document_id,
                Document.organization_id == organization_id,
            )
            .first()
        )
        if document is not None:
            document.status = "embedding_failed"
            document.processing_error = str(exc)[:1000]
            db.commit()
            db.refresh(document)
        raise HTTPException(status_code=502, detail="NVIDIA embedding failed. Check document processing status for details.")
