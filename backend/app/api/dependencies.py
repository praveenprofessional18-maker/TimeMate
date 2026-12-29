from uuid import UUID

from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import User


def get_current_user(
    x_demo_user_id: UUID | None = Header(default=None),
    db: Session = Depends(get_db),
) -> User:
    """Temporary identity lookup until real authentication is added."""
    user = None
    if settings.allow_demo_auth and x_demo_user_id:
        user = db.get(User, x_demo_user_id)
    if user is None or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Authentication required.")
    return user
