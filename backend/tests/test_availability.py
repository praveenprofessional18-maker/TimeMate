from datetime import datetime, timedelta, timezone

from tests.test_companions import sign_up

URL = "/api/v1/availability"


def slot(hours_ahead=48, length=4):
    start = datetime.now(timezone.utc) + timedelta(hours=hours_ahead)
    return {
        "starts_at": start.isoformat(),
        "ends_at": (start + timedelta(hours=length)).isoformat(),
    }


def companion(client):
    headers = sign_up(client, "c@example.com", "companion")
    profile = {
        "display_name": "Karan", "city": "Chennai", "hourly_rate_paise": 240_000,
        "available_activities": ["Coffee"], "date_of_birth": "1995-01-01",
        "gender": "male", "bio": "Hello",
    }
    client.post("/api/v1/profiles/companion", json=profile, headers=headers)
    return headers


def test_add_slot_and_reject_bad_ones(client) -> None:
    headers = companion(client)

    assert client.post(URL, json=slot(), headers=headers).status_code == 201
    assert client.post(URL, json=slot(50), headers=headers).status_code == 409
    assert client.post(URL, json=slot(-5), headers=headers).status_code == 422
    assert client.post(URL, json=slot(100, 0), headers=headers).status_code == 422


def test_list_upcoming_slots(client) -> None:
    headers = companion(client)
    created = client.post(URL, json=slot(), headers=headers).json()
    url = f"/api/v1/companions/{created['companion_profile_id']}/availability"

    assert [item["id"] for item in client.get(url, headers=headers).json()] == [created["id"]]


def test_owner_can_delete_a_slot(client) -> None:
    headers = companion(client)
    url = f"{URL}/{client.post(URL, json=slot(), headers=headers).json()['id']}"

    assert client.delete(url, headers=headers).status_code == 204
    assert client.delete(url, headers=headers).status_code == 404
