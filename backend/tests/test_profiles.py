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
