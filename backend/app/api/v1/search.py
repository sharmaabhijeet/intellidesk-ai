import logging

from fastapi import APIRouter, Depends, HTTPException
from openai import AsyncOpenAI
from sqlalchemy.orm import Session

from app.api.v1.dependencies import get_current_user
from app.core.config import settings
from app.db.session import get_db
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.membership import Membership
from app.models.user import User
from app.schemas.search import SearchRequest, SearchResponse, SearchResult

router = APIRouter(prefix="/search", tags=["Semantic Search"])
logger = logging.getLogger(__name__)


def current_organization_id(db: Session, user: User):
    membership = (
        db.query(Membership)
        .filter(Membership.user_id == user.id)
        .order_by(Membership.id.asc())
        .first()
    )
    if membership is None:
        raise HTTPException(status_code=404, detail="No workspace found for this account")
    return membership.organization_id


@router.post("", response_model=SearchResponse)
async def semantic_search(
    payload: SearchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Find the most relevant indexed chunks in the current user's workspace."""
    if settings.AI_PROVIDER.lower() != "nvidia":
        raise HTTPException(status_code=503, detail="NVIDIA search provider is not enabled")
    if not settings.NVIDIA_API_KEY:
        raise HTTPException(status_code=503, detail="NVIDIA_API_KEY is not configured")

    organization_id = current_organization_id(db, current_user)
    client = AsyncOpenAI(
        base_url=settings.NVIDIA_BASE_URL.rstrip("/"),
        api_key=settings.NVIDIA_API_KEY,
    )

    try:
        embedding_response = await client.embeddings.create(
            model=settings.NVIDIA_EMBEDDING_MODEL,
            input=payload.query,
            dimensions=settings.NVIDIA_EMBEDDING_DIMENSIONS,
            extra_body={
                "input_type": "query",
                "encoding_format": "float",
                "truncate": "END",
            },
        )
        if not embedding_response.data:
            raise RuntimeError("NVIDIA returned no query embedding")

        query_vector = embedding_response.data[0].embedding
        if len(query_vector) != settings.NVIDIA_EMBEDDING_DIMENSIONS:
            raise RuntimeError(
                "NVIDIA query embedding dimension mismatch: "
                f"expected {settings.NVIDIA_EMBEDDING_DIMENSIONS}, "
                f"received {len(query_vector)}"
            )

        distance = DocumentChunk.embedding_nvidia.cosine_distance(query_vector)
        rows = (
            db.query(DocumentChunk, Document)
            .join(Document, Document.id == DocumentChunk.document_id)
            .filter(
                DocumentChunk.organization_id == organization_id,
                Document.organization_id == organization_id,
                Document.status == "indexed",
                DocumentChunk.embedding_nvidia.is_not(None),
            )
            .order_by(distance.asc())
            .limit(payload.top_k)
            .all()
        )

        results = [
            SearchResult(
                chunk_id=str(chunk.id),
                document_id=str(document.id),
                document_name=document.original_filename,
                chunk_index=chunk.chunk_index,
                content=chunk.content,
                similarity=round(max(0.0, min(1.0, 1.0 - float(chunk_distance))), 4),
            )
            for (chunk, document), chunk_distance in [
                ((chunk, document), float(distance_value))
                for chunk, document, distance_value in (
                    db.query(DocumentChunk, Document, distance.label("distance"))
                    .join(Document, Document.id == DocumentChunk.document_id)
                    .filter(
                        DocumentChunk.organization_id == organization_id,
                        Document.organization_id == organization_id,
                        Document.status == "indexed",
                        DocumentChunk.embedding_nvidia.is_not(None),
                    )
                    .order_by(distance.asc())
                    .limit(payload.top_k)
                    .all()
                )
            ]
        ]

        return SearchResponse(query=payload.query, results=results, total=len(results))
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Semantic search failed for user %s", current_user.id)
        raise HTTPException(status_code=502, detail="Semantic search provider failed. Check backend logs.")
    finally:
        await client.close()
