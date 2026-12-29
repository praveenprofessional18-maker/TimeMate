AUTH = "/api/v1/auth"
ACCOUNT = {"email": "a@example.com", "password": "correct horse battery"}


def register(client):
    return client.post(f"{AUTH}/register", json={**ACCOUNT, "role": "customer"})


def test_register_hides_password_and_rejects_duplicates(client) -> None:
    response = register(client)

    assert response.status_code == 201
    assert not {"password", "password_hash"} & response.json().keys()
    assert register(client).status_code == 409
