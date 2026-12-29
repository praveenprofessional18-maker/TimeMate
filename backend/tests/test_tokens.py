from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.database import get_db
from app.main import app
from app.models import AuthSession, User, UserRole
from app.services.tokens import create_session, hash_token


def test_creating_a_session_removes_expired_sessions(client) -> None:
    with next(app.dependency_overrides[get_db]()) as db:
        user = User(email="session@example.com", role=UserRole.customer)
        db.add(user)
        db.commit()
        expired = AuthSession(
            token_hash="a" * 64,
            user_id=user.id,
            expires_at=datetime.now(timezone.utc) - timedelta(minutes=1),
        )
        db.add(expired)
        db.commit()

        token = create_session(db, user)

        assert db.scalar(
            select(AuthSession).where(AuthSession.token_hash == "a" * 64)
        ) is None
        assert db.get(AuthSession, hash_token(token)) is not None
