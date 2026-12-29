from datetime import datetime, timedelta, timezone

from sqlalchemy import select

from app.database import get_db
from app.main import app
from app.models import AuthSession, User
from app.services.tokens import hash_token

AUTH = "/api/v1/auth"
ACCOUNT = {"email": "a@example.com", "password": "correct horse battery"}


def register(client):
    return client.post(f"{AUTH}/register", json={**ACCOUNT, "role": "customer"})


def test_register_hides_password_and_rejects_duplicates(client) -> None:
    response = register(client)

    assert response.status_code == 201
    assert not {"password", "password_hash"} & response.json().keys()
    assert register(client).status_code == 409


def test_register_normalizes_email_whitespace_and_case(client) -> None:
    response = client.post(
        f"{AUTH}/register",
        json={**ACCOUNT, "email": "  A@EXAMPLE.COM  ", "role": "customer"},
    )

    assert response.status_code == 201
    assert response.json()["email"] == "a@example.com"


def login(client, **change):
    return client.post(f"{AUTH}/login", json={**ACCOUNT, **change})


def test_login_returns_token_only_for_valid_credentials(client) -> None:
    register(client)

    response = login(client)
    assert response.json()["access_token"]
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "no-referrer"
    assert login(client, password="wrong password").status_code == 401
    assert login(client, email="b@example.com").status_code == 401


def auth_header(client):
    register(client)
    return {"Authorization": f"Bearer {login(client).json()['access_token']}"}


def test_me_requires_a_valid_token(client) -> None:
    headers = auth_header(client)

    assert client.get(f"{AUTH}/me", headers=headers).json()["email"] == ACCOUNT["email"]
    bad = {"Authorization": "Bearer nonsense"}
    assert client.get(f"{AUTH}/me", headers=bad).status_code == 401
    assert client.get(f"{AUTH}/me").status_code == 401


def test_expired_session_is_rejected(client) -> None:
    headers = auth_header(client)
    token = headers["Authorization"].removeprefix("Bearer ")
    with next(app.dependency_overrides[get_db]()) as db:
        session = db.get(AuthSession, hash_token(token))
        assert session is not None
        session.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)
        db.commit()

    assert client.get(f"{AUTH}/me", headers=headers).status_code == 401


def test_logout_revokes_the_token(client) -> None:
    headers = auth_header(client)

    assert client.post(f"{AUTH}/logout", headers=headers).status_code == 204
    assert client.get(f"{AUTH}/me", headers=headers).status_code == 401


def test_account_locks_after_repeated_failures(client) -> None:
    register(client)
    for _ in range(5):
        login(client, password="wrong password")

    assert login(client).status_code == 401


def test_successful_login_clears_expired_lockout(client) -> None:
    register(client)
    with next(app.dependency_overrides[get_db]()) as db:
        user = db.scalar(select(User).where(User.email == ACCOUNT["email"]))
        assert user is not None
        user.failed_logins = 4
        user.locked_until = datetime.now(timezone.utc) - timedelta(minutes=1)
        db.commit()

    assert login(client).status_code == 200

    with next(app.dependency_overrides[get_db]()) as db:
        user = db.scalar(select(User).where(User.email == ACCOUNT["email"]))
        assert user is not None
        assert user.failed_logins == 0
        assert user.locked_until is None
