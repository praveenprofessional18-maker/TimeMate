from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_session, get_current_user
from app.contracts import Credentials, RegisterRequest, TokenResponse, UserResponse
from app.database import get_db
from app.models import AuthSession, User, UserRole
from app.services.passwords import hash_password, verify_password
from app.services.tokens import create_session

router = APIRouter(prefix="/auth", tags=["auth"])
# Checked for unknown emails so response time does not reveal which accounts exist.
DUMMY_HASH = hash_password("not-a-real-password")
MAX_FAILED_LOGINS = 5
LOCKOUT = timedelta(minutes=15)


def is_locked(user: User) -> bool:
    until = user.locked_until
    if until is None:
        return False
    if until.tzinfo is None:  # SQLite drops the timezone.
        until = until.replace(tzinfo=timezone.utc)
    return until > datetime.now(timezone.utc)


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> User:
    user = User(
        email=payload.email,
        role=UserRole(payload.role.value),
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Email is already registered.") from error
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: Credentials, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email).with_for_update())
    stored = (user and user.password_hash) or DUMMY_HASH
    valid = verify_password(payload.password, stored)
    if user and is_locked(user):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password.")
    if not (valid and user and user.password_hash and user.is_active):
        if user:
            user.failed_logins += 1
            if user.failed_logins >= MAX_FAILED_LOGINS:
                user.failed_logins = 0
                user.locked_until = datetime.now(timezone.utc) + LOCKOUT
            db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password.")
    user.failed_logins = 0
    user.locked_until = None
    return TokenResponse(access_token=create_session(db, user))


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)) -> User:
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    session: AuthSession = Depends(get_current_session),
    db: Session = Depends(get_db),
) -> None:
    db.delete(session)
    db.commit()
