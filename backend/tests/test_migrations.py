from pathlib import Path
import sqlite3

from alembic import command
from alembic.config import Config

BACKEND_DIR = Path(__file__).resolve().parents[1]


def test_initial_migration_upgrades_and_downgrades(tmp_path, monkeypatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    database_path = tmp_path / "migration-test.db"
    config = Config(str(BACKEND_DIR / "alembic.ini"))
    config.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    config.set_main_option("sqlalchemy.url", f"sqlite:///{database_path}")

    command.upgrade(config, "head")

    with sqlite3.connect(database_path) as connection:
        table_names = {
            row[0]
            for row in connection.execute(
                "SELECT name FROM sqlite_master WHERE type='table'",
            )
        }

    assert {
        "users",
        "customer_profiles",
        "companion_profiles",
        "availability",
        "bookings",
        "payments",
        "messages",
        "reviews",
        "reports",
        "auth_sessions",
    } <= table_names

    command.downgrade(config, "base")

    with sqlite3.connect(database_path) as connection:
        remaining_tables = {
            row[0]
            for row in connection.execute(
                "SELECT name FROM sqlite_master WHERE type='table'",
            )
        }

    assert not {
        "users",
        "customer_profiles",
        "companion_profiles",
        "availability",
        "bookings",
        "payments",
        "messages",
        "reviews",
        "reports",
    } & remaining_tables
