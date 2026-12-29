import pytest

from sqlalchemy import select

from app.database import get_db
from app.main import app
from app.models import CompanionProfile, User

URL = "/api/v1/companions"


def sign_up(client, email, role):
    account = {"email": email, "password": "correct horse battery"}
    client.post("/api/v1/auth/register", json={**account, "role": role})
    token = client.post("/api/v1/auth/login", json=account).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def viewer(client):
    for name, city, rate, activity in [
        ("Arjun", "Bengaluru", 280_000, "Movies"),
        ("Karan", "Chennai", 240_000, "Coffee"),
    ]:
        headers = sign_up(client, f"{name.lower()}@example.com", "companion")
        profile = {
            "display_name": name, "city": city, "hourly_rate_paise": rate,
            "available_activities": [activity], "date_of_birth": "1995-01-01",
            "gender": "male", "bio": "Hello",
        }
        client.post("/api/v1/profiles/companion", json=profile, headers=headers)
    return sign_up(client, "viewer@example.com", "customer")


def names(client, viewer, **params):
    return [c["display_name"] for c in client.get(URL, params=params, headers=viewer).json()]


def test_listing_requires_login_and_hides_private_fields(client, viewer) -> None:
    assert client.get(URL).status_code == 401
    first = client.get(URL, headers=viewer).json()[0]
    assert not {"date_of_birth", "user_id"} & first.keys()
    assert names(client, viewer) == ["Arjun", "Karan"]


def test_filter_by_city_ignores_case(client, viewer) -> None:
    assert names(client, viewer, city="chennai") == ["Karan"]


def test_filter_by_maximum_rate(client, viewer) -> None:
    assert names(client, viewer, max_rate_paise=250_000) == ["Karan"]


def test_filter_by_activity(client, viewer) -> None:
    assert names(client, viewer, activity="movies") == ["Arjun"]


def test_results_are_paginated(client, viewer) -> None:
    assert names(client, viewer, limit=1, offset=1) == ["Karan"]
    assert client.get(URL, params={"limit": 500}, headers=viewer).status_code == 422


def test_companion_detail(client, viewer) -> None:
    companion = client.get(URL, headers=viewer).json()[0]

    assert client.get(f"{URL}/{companion['id']}", headers=viewer).json() == companion
    missing = "00000000-0000-0000-0000-000000000000"
    assert client.get(f"{URL}/{missing}", headers=viewer).status_code == 404


def test_search_hides_private_and_inactive_companions(client, viewer) -> None:
    with next(app.dependency_overrides[get_db]()) as db:
        arjun = db.scalar(
            select(CompanionProfile).where(CompanionProfile.display_name == "Arjun")
        )
        karan = db.scalar(select(User).where(User.email == "karan@example.com"))
        assert arjun is not None and karan is not None
        arjun.public_profile = False
        karan.is_active = False
        db.commit()

    assert names(client, viewer) == []
