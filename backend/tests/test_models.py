from app.models import Base


def test_initial_schema_contains_shared_module_tables() -> None:
    expected_tables = {
        "users",
        "customer_profiles",
        "companion_profiles",
        "availability",
        "bookings",
        "payments",
        "messages",
        "reviews",
        "reports",
    }

    assert expected_tables <= set(Base.metadata.tables)
