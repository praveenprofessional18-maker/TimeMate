from datetime import datetime, timezone

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuthSession, User
from app.services.tokens import hash_token

bearer = HTTPBearer(auto_error=False)


def get_current_session(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> AuthSession:
    session = None
    if credentials:
        session = db.get(AuthSession, hash_token(credentials.credentials))
    if session is not None:
        expires_at = session.expires_at
        if expires_at.tzinfo is None:  # SQLite drops the timezone.
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at > datetime.now(timezone.utc) and session.user.is_active:
            return session
    raise HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Authentication required.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_user(session: AuthSession = Depends(get_current_session)) -> User:
    return session.user
