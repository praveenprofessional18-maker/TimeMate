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

def test_health_returns_503_without_exposing_database_error(client) -> None:
    from sqlalchemy.exc import SQLAlchemyError

    from app.database import get_db
    from app.main import app

    class UnavailableDatabase:
        def execute(self, _statement):
            raise SQLAlchemyError("private database diagnostic")

    original = app.dependency_overrides[get_db]
    app.dependency_overrides[get_db] = lambda: UnavailableDatabase()
    try:
        for route in ("/health", "/api/v1/health"):
            response = client.get(route)
            assert response.status_code == 503
            assert response.json() == {"detail": "Database is unavailable."}
            assert "private database diagnostic" not in response.text
    finally:
        app.dependency_overrides[get_db] = original
