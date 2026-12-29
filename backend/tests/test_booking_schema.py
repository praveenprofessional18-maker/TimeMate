from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.contracts import BookingCreate

VALID = {
    "companion_profile_id": str(uuid4()),
    "activity": "Coffee",
    "starts_at": "2030-01-01T10:00:00+05:30",
    "duration_minutes": 120,
}


@pytest.mark.parametrize(
    "change",
    [{"duration_minutes": 30}, {"duration_minutes": 75}, {"activity": "  "},
     {"starts_at": "2030-01-01T10:00:00"}, {"amount_paise": 1}],
)
def test_invalid_booking_input_is_rejected(change) -> None:
    with pytest.raises(ValidationError):
        BookingCreate(**{**VALID, **change})
