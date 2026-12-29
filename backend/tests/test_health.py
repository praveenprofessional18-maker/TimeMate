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


def test_cors_preflight_allows_only_api_methods_and_headers(client) -> None:
    headers = {
        "Origin": "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "authorization,content-type",
    }
    response = client.options("/api/v1/auth/login", headers=headers)

    assert response.status_code == 200
    assert response.headers["access-control-allow-methods"] == "GET, POST, DELETE"
    assert response.headers["access-control-allow-headers"] == "Accept, Accept-Language, Authorization, Content-Language, Content-Type"

    headers["Access-Control-Request-Method"] = "PUT"
    assert client.options("/api/v1/auth/login", headers=headers).status_code == 400
