from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.contracts import BookingCreate, BookingResponse
from app.database import get_db
from app.models import Booking, BookingStatus, CompanionProfile, User, UserRole
from app.services.pricing import booking_amount_paise, platform_fee_paise

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    if user.role != UserRole.customer or user.customer_profile is None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "A customer profile is required.")

    # Lock the companion row so concurrent requests are checked one at a time.
    companion = db.scalar(
        select(CompanionProfile)
        .where(CompanionProfile.id == payload.companion_profile_id)
        .with_for_update()
    )
    if companion is None or not companion.public_profile:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Companion not found.")

    starts_at = payload.starts_at.astimezone(timezone.utc)
    if starts_at <= datetime.now(timezone.utc):
        raise HTTPException(422, "Booking must start in the future.")

    amount = booking_amount_paise(companion.hourly_rate_paise, payload.duration_minutes)
    booking = Booking(
        reference_id=f"TM-{uuid4().hex[:12].upper()}",
        customer_profile_id=user.customer_profile.id,
        companion_profile_id=companion.id,
        activity=payload.activity,
        starts_at=starts_at,
        duration_minutes=payload.duration_minutes,
        amount_paise=amount,
        platform_fee_paise=platform_fee_paise(amount),
        status=BookingStatus.pending,
    )
    db.add(booking)
    db.commit()
    return booking
