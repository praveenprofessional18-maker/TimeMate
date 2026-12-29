import pytest

from app.services.passwords import hash_password, verify_password


def test_password_is_salted_and_verified() -> None:
    first = hash_password("correct horse battery")

    assert "correct" not in first
    assert first != hash_password("correct horse battery")
    assert verify_password("correct horse battery", first)
    assert not verify_password("wrong password", first)


@pytest.mark.parametrize("stored", ["", "salt", "zz$11", "aa$" + "00" * 64, "00" * 16 + "$"])
def test_malformed_password_hash_is_rejected(stored: str) -> None:
    assert not verify_password("correct horse battery", stored)
