from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.v1.dependencies import get_current_user
from app.db.session import get_db
from app.models.conversation import Conversation
from app.models.document import Document
from app.models.membership import Membership
from app.models.message import Message
from app.models.user import User

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


def current_organization_id(db: Session, user: User):
    membership = db.query(Membership).filter(Membership.user_id == user.id).order_by(Membership.id.asc()).first()
    if membership is None:
        raise HTTPException(status_code=404, detail="No workspace found")
    return membership.organization_id


@router.get("/summary")
def dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    org_id = current_organization_id(db, current_user)
    month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    documents = db.query(Document).filter(Document.organization_id == org_id)
    conversations = db.query(Conversation).filter(Conversation.organization_id == org_id)
    questions = (
        db.query(func.count(Message.id))
        .join(Conversation, Conversation.id == Message.conversation_id)
        .filter(Conversation.organization_id == org_id, Message.role == "user")
    )
    memberships = db.query(Membership).filter(Membership.organization_id == org_id)

    recent_docs = documents.order_by(Document.created_at.desc()).limit(5).all()
    recent_chats = conversations.order_by(Conversation.updated_at.desc()).limit(5).all()
    activity = [
        {
            "type": "document",
            "title": doc.original_filename,
            "detail": f"Document {doc.status.replace('_', ' ')}",
            "created_at": doc.created_at.isoformat() if doc.created_at else None,
        }
        for doc in recent_docs
    ] + [
        {
            "type": "conversation",
            "title": chat.title,
            "detail": "Conversation updated",
            "created_at": chat.updated_at.isoformat() if chat.updated_at else None,
        }
        for chat in recent_chats
    ]
    activity.sort(key=lambda item: item["created_at"] or "", reverse=True)

    return {
        "documents_total": documents.count(),
        "documents_indexed": documents.filter(Document.status == "indexed").count(),
        "documents_processing": documents.filter(Document.status.in_([ "processing", "uploaded" ])).count(),
        "documents_failed": documents.filter(Document.status.in_([ "failed", "embedding_failed", "needs_review" ])).count(),
        "conversations_total": conversations.count(),
        "questions_total": questions.scalar() or 0,
        "questions_this_month": questions.filter(Message.created_at >= month_start).scalar() or 0,
        "workspace_members": memberships.count(),
        "activity": activity[:8],
        "metrics_note": "Answer quality, coverage percentage, and response-time metrics are not tracked yet.",
    }
