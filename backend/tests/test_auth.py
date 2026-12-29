from uuid import uuid4

import pytest
from fastapi import HTTPException

from app.api.dependencies import get_current_user
from app.config import settings


def test_demo_auth_is_disabled_by_default() -> None:
    assert type(settings).model_fields["allow_demo_auth"].default is False


def test_header_is_ignored_when_demo_auth_is_off(monkeypatch) -> None:
    monkeypatch.setattr(settings, "allow_demo_auth", False)
    with pytest.raises(HTTPException) as error:
        get_current_user(x_demo_user_id=uuid4(), db=None)
    assert error.value.status_code == 401
