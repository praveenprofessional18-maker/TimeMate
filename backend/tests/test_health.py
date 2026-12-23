def test_health_routes_are_available(client) -> None:
    root_response = client.get("/health")
    versioned_response = client.get("/api/v1/health")

    assert root_response.status_code == 200
    assert root_response.json() == {
        "status": "ok",
        "database": "ok",
        "environment": "development",
    }
    assert versioned_response.status_code == 200
    assert versioned_response.json() == root_response.json()
