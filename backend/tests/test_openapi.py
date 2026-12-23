def test_openapi_documents_health_and_shared_contracts(client) -> None:
    response = client.get("/openapi.json")

    assert response.status_code == 200
    document = response.json()
    assert "/health" in document["paths"]
    assert "/api/v1/health" in document["paths"]
    assert "HealthResponse" in document["components"]["schemas"]
    assert "/api/v1/contracts" in document["paths"]
    assert "BookingResponse" in document["components"]["schemas"]
    assert "CustomerProfileResponse" in document["components"]["schemas"]
    assert "CompanionProfileResponse" in document["components"]["schemas"]
