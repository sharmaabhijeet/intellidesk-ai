from uuid import UUID
from pydantic import BaseModel, Field


class AskRequest(BaseModel):
    question: str = Field(min_length=2, max_length=2000)
    top_k: int = Field(default=5, ge=1, le=10)
    conversation_id: UUID | None = None
    document_id: UUID | None = None


class AnswerSource(BaseModel):
    citation: int
    document_id: str
    document_name: str
    chunk_id: str
    chunk_index: int
    excerpt: str
    similarity: float


class AskResponse(BaseModel):
    question: str
    answer: str
    sources: list[AnswerSource]
    model: str
    conversation_id: str
    user_message_id: str
    assistant_message_id: str
