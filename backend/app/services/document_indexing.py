import logging
from collections.abc import Sequence

from openai import AsyncOpenAI
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document
from app.models.document_chunk import DocumentChunk

logger = logging.getLogger(__name__)

EMBEDDING_MODEL = "text-embedding-3-small"
EMBEDDING_DIMENSIONS = 1536
CHUNK_SIZE = 1200
CHUNK_OVERLAP = 200
EMBEDDING_BATCH_SIZE = 64


def split_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """Split extracted text into overlapping, whitespace-aware character chunks."""
    normalized = " ".join(text.split())
    if not normalized:
        return []
    if overlap < 0 or chunk_size <= 0 or overlap >= chunk_size:
        raise ValueError("Chunk overlap must be non-negative and smaller than chunk size")

    chunks: list[str] = []
    start = 0
    while start < len(normalized):
        end = min(start + chunk_size, len(normalized))
        if end < len(normalized):
            boundary = normalized.rfind(" ", start + chunk_size // 2, end)
            if boundary > start:
                end = boundary
        chunk = normalized[start:end].strip()
        if chunk:
            chunks.append(chunk)
        if end >= len(normalized):
            break
        start = max(end - overlap, start + 1)
    return chunks


async def index_document(db: Session, document: Document) -> int:
    """Create chunks and embeddings for one document, replacing any prior index."""
    if not settings.OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    pieces = split_text(document.extracted_text or "")
    if not pieces:
        return 0

    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    created = 0
    try:
        db.query(DocumentChunk).filter(DocumentChunk.document_id == document.id).delete(
            synchronize_session=False
        )

        for offset in range(0, len(pieces), EMBEDDING_BATCH_SIZE):
            batch = pieces[offset : offset + EMBEDDING_BATCH_SIZE]
            response = await client.embeddings.create(
                model=EMBEDDING_MODEL,
                input=batch,
                dimensions=EMBEDDING_DIMENSIONS,
            )
            vectors = sorted(response.data, key=lambda item: item.index)
            if len(vectors) != len(batch):
                raise RuntimeError("Embedding API returned an unexpected number of vectors")

            for local_index, (content, vector) in enumerate(zip(batch, vectors)):
                db.add(
                    DocumentChunk(
                        document_id=document.id,
                        organization_id=document.organization_id,
                        chunk_index=offset + local_index,
                        content=content,
                        token_count=max(1, len(content) // 4),
                        embedding=vector.embedding,
                        embedding_model=EMBEDDING_MODEL,
                    )
                )
            created += len(batch)

        db.commit()
        return created
    except Exception:
        db.rollback()
        logger.exception("Failed to index document %s", document.id)
        raise
    finally:
        await client.close()
