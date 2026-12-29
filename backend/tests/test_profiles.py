import pytest

PROFILE = {"date_of_birth": "1995-01-01", "city": "Chennai", "bio": "Hello"}


def sign_up(client, role):
    account = {"email": f"{role}@example.com", "password": "correct horse battery"}
    client.post("/api/v1/auth/register", json={**account, "role": role})
    token = client.post("/api/v1/auth/login", json=account).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.parametrize("born, expected", [("1995-01-01", 201), ("2015-01-01", 422)])
def test_customer_profile_requires_an_adult(client, born, expected) -> None:
    body = {**PROFILE, "full_name": "Asha", "date_of_birth": born}
    response = client.post(
        "/api/v1/profiles/customer", json=body, headers=sign_up(client, "customer")
    )
    assert response.status_code == expected


def test_companion_profile_is_created_once_by_companions_only(client) -> None:
    body = {
        **PROFILE, "display_name": "Karan", "gender": "male",
        "hourly_rate_paise": 240_000, "available_activities": ["Coffee"],
    }
    url = "/api/v1/profiles/companion"
    companion = sign_up(client, "companion")

    assert client.post(url, json=body, headers=sign_up(client, "customer")).status_code == 403
    assert client.post(url, json=body, headers=companion).status_code == 201
    assert client.post(url, json=body, headers=companion).status_code == 409


def test_profile_labels_are_trimmed_and_bounded(client) -> None:
    headers = sign_up(client, "companion")
    body = {
        **PROFILE, "display_name": "Karan", "gender": "male",
        "hourly_rate_paise": 240_000, "available_activities": [" Coffee "],
        "interests": [" Music "],
    }

    response = client.post("/api/v1/profiles/companion", json=body, headers=headers)
    assert response.status_code == 201
    assert response.json()["available_activities"] == ["Coffee"]
    assert response.json()["interests"] == ["Music"]

    body["available_activities"] = [" "]
    assert client.post("/api/v1/profiles/companion", json=body, headers=headers).status_code == 422
