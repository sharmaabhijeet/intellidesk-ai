import logging

from openai import AsyncOpenAI
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.document import Document
from app.models.document_chunk import DocumentChunk

logger = logging.getLogger(__name__)

CHUNK_SIZE = 1200
CHUNK_OVERLAP = 200
EMBEDDING_BATCH_SIZE = 32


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


def _embedding_client() -> AsyncOpenAI:
    """NVIDIA NIM exposes an OpenAI-compatible embeddings client interface."""
    if settings.AI_PROVIDER.lower() != "nvidia":
        raise RuntimeError(f"Unsupported AI_PROVIDER: {settings.AI_PROVIDER}")

    if not settings.NVIDIA_API_KEY:
        raise RuntimeError("NVIDIA_API_KEY is not configured in backend/.env")

    dimensions = settings.NVIDIA_EMBEDDING_DIMENSIONS
    if not 128 <= dimensions <= 2048:
        raise RuntimeError("NVIDIA_EMBEDDING_DIMENSIONS must be between 128 and 2048")

    return AsyncOpenAI(
        base_url=settings.NVIDIA_BASE_URL.rstrip("/"),
        api_key=settings.NVIDIA_API_KEY,
    )


async def index_document(db: Session, document: Document) -> int:
    """Create NVIDIA embeddings for one document, replacing any prior index."""
    pieces = split_text(document.extracted_text or "")
    if not pieces:
        return 0

    client = _embedding_client()
    created = 0
    try:
        # Keep all chunks for a document consistent: replace its prior index
        # only after all remote embedding batches have succeeded.
        embedded_batches: list[tuple[int, list[str], list[list[float]]]] = []

        for offset in range(0, len(pieces), EMBEDDING_BATCH_SIZE):
            batch = pieces[offset : offset + EMBEDDING_BATCH_SIZE]
            response = await client.embeddings.create(
                model=settings.NVIDIA_EMBEDDING_MODEL,
                input=batch,
                dimensions=settings.NVIDIA_EMBEDDING_DIMENSIONS,
                extra_body={
                    "input_type": "passage",
                    "encoding_format": "float",
                    "truncate": "END",
                },
            )
            vectors = sorted(response.data, key=lambda item: item.index)
            if len(vectors) != len(batch):
                raise RuntimeError("NVIDIA returned an unexpected number of embeddings")

            for vector in vectors:
                if len(vector.embedding) != settings.NVIDIA_EMBEDDING_DIMENSIONS:
                    raise RuntimeError(
                        "NVIDIA embedding dimension mismatch: "
                        f"expected {settings.NVIDIA_EMBEDDING_DIMENSIONS}, "
                        f"received {len(vector.embedding)}"
                    )
            embedded_batches.append(
                (offset, batch, [item.embedding for item in vectors])
            )

        db.query(DocumentChunk).filter(
            DocumentChunk.document_id == document.id
        ).delete(synchronize_session=False)

        for offset, batch, vectors in embedded_batches:
            for local_index, (content, embedding) in enumerate(zip(batch, vectors)):
                db.add(
                    DocumentChunk(
                        document_id=document.id,
                        organization_id=document.organization_id,
                        chunk_index=offset + local_index,
                        content=content,
                        token_count=max(1, len(content) // 4),
                        embedding_nvidia=embedding,
                        embedding_model=settings.NVIDIA_EMBEDDING_MODEL,
                    )
                )
                created += 1

        db.commit()
        return created
    except Exception:
        db.rollback()
        logger.exception("Failed to index document %s with NVIDIA", document.id)
        raise
    finally:
        await client.close()
