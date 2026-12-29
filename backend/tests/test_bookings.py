from datetime import date, datetime, timedelta, timezone

import pytest

from app.models import Availability, AvailabilityStatus, CompanionProfile, CustomerProfile, User, UserRole
from app.database import get_db
from app.main import app
from app.services.tokens import create_session

URL = "/api/v1/bookings"


@pytest.fixture
def people(client):
    with next(app.dependency_overrides[get_db]()) as db:
        users = {
            name: User(email=f"{name}@example.com", role=role)
            for name, role in [
                ("customer", UserRole.customer),
                ("other", UserRole.customer),
                ("companion", UserRole.companion),
            ]
        }
        common = {"date_of_birth": date(1995, 1, 1), "city": "Chennai", "bio": "Hi"}
        for name in ("customer", "other"):
            db.add(CustomerProfile(user=users[name], full_name=name, **common))
        profile = CompanionProfile(
            user=users["companion"], display_name="Karan", gender="male",
            hourly_rate_paise=240_000, available_activities=["Coffee"], **common,
        )
        now = datetime.now(timezone.utc)
        open_slot = Availability(
            companion_profile=profile, status=AvailabilityStatus.available,
            starts_at=now, ends_at=now + timedelta(days=7),
        )
        db.add_all([*users.values(), profile, open_slot])
        db.commit()
        headers = {
            n: {"Authorization": f"Bearer {create_session(db, u)}"}
            for n, u in users.items()
        }
        return {**headers, "companion_id": str(profile.id)}


def payload(people, hours_ahead=48, activity="Coffee"):
    start = datetime.now(timezone.utc).replace(microsecond=0) + timedelta(hours=hours_ahead)
    return {
        "companion_profile_id": people["companion_id"],
        "activity": activity,
        "starts_at": start.isoformat(),
        "duration_minutes": 120,
    }


def book(client, people, **kwargs):
    return client.post(URL, json=payload(people, **kwargs), headers=people["customer"])


def test_customer_creates_priced_booking(client, people) -> None:
    response = book(client, people)

    assert response.status_code == 201
    body = response.json()
    assert body["status"] == "pending"
    assert body["amount_paise"] == 480_000
    assert body["platform_fee_paise"] == 48_000


def test_booking_requires_an_offered_activity_and_stores_its_canonical_name(client, people) -> None:
    assert book(client, people, activity="Dinner").status_code == 422

    response = book(client, people, activity=" coffee ")
    assert response.status_code == 201
    assert response.json()["activity"] == "Coffee"


def test_booking_requires_authentication(client, people) -> None:
    assert client.post(URL, json=payload(people)).status_code == 401


def test_companion_cannot_create_booking(client, people) -> None:
    response = client.post(URL, json=payload(people), headers=people["companion"])
    assert response.status_code == 403


def test_past_booking_is_rejected(client, people) -> None:
    assert book(client, people, hours_ahead=-1).status_code == 422


@pytest.mark.parametrize("hours_ahead, expected", [(49, 409), (47, 409), (50, 201)])
def test_overlapping_slots(client, people, hours_ahead, expected) -> None:
    book(client, people)
    assert book(client, people, hours_ahead=hours_ahead).status_code == expected


def test_users_only_list_their_own_bookings(client, people) -> None:
    book(client, people)

    for name, count in [("customer", 1), ("companion", 1), ("other", 0)]:
        assert len(client.get(URL, headers=people[name]).json()) == count


def test_booking_is_hidden_from_other_users(client, people) -> None:
    url = f"{URL}/{book(client, people).json()['reference_id']}"

    assert client.get(url, headers=people["customer"]).status_code == 200
    assert client.get(url, headers=people["other"]).status_code == 404


def test_booking_can_be_cancelled_only_once(client, people) -> None:
    url = f"{URL}/{book(client, people).json()['reference_id']}/cancel"

    first = client.post(url, headers=people["customer"])
    assert first.json()["status"] == "cancelled"
    assert client.post(url, headers=people["customer"]).status_code == 409
    assert book(client, people).status_code == 201


@pytest.mark.parametrize("action, result", [("accept", "accepted"), ("decline", "declined")])
def test_companion_responds_to_booking(client, people, action, result) -> None:
    url = f"{URL}/{book(client, people).json()['reference_id']}/{action}"

    assert client.post(url, headers=people["customer"]).status_code == 403
    assert client.post(url, headers=people["companion"]).json()["status"] == result


def test_booking_outside_availability_is_rejected(client, people) -> None:
    assert book(client, people, hours_ahead=24 * 30).status_code == 409
