import pytest
from pydantic import ValidationError

from app.contracts import Credentials


def test_email_is_lowercased() -> None:
    assert Credentials(email="A@Example.com", password="x" * 10).email == "a@example.com"


@pytest.mark.parametrize("email, password", [("bad", "x" * 10), ("a@b.com", "short")])
def test_weak_or_invalid_credentials_are_rejected(email, password) -> None:
    with pytest.raises(ValidationError):
        Credentials(email=email, password=password)
