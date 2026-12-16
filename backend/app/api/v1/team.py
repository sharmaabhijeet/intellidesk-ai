from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.v1.dependencies import get_current_user
from app.db.session import get_db
from app.models.membership import Membership
from app.models.user import User

router = APIRouter(prefix="/team", tags=["Team"])


@router.get("/members")
def list_members(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    membership = db.query(Membership).filter(Membership.user_id == current_user.id).order_by(Membership.id.asc()).first()
    if membership is None:
        raise HTTPException(status_code=404, detail="No workspace found")
    rows = (
        db.query(Membership, User)
        .join(User, User.id == Membership.user_id)
        .filter(Membership.organization_id == membership.organization_id)
        .order_by(Membership.id.asc())
        .all()
    )
    return {
        "items": [
            {
                "id": str(member.id),
                "user_id": str(user.id),
                "full_name": user.full_name,
                "email": user.email,
                "role": member.role,
                "is_active": user.is_active,
            }
            for member, user in rows
        ],
        "total": len(rows),
    }
