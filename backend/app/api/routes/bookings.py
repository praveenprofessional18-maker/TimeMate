from datetime import datetime, timedelta, timezone
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.contracts import BookingCreate, BookingResponse
from app.database import get_db
from app.models import (
    Availability,
    AvailabilityStatus,
    Booking,
    BookingStatus,
    CompanionProfile,
    User,
    UserRole,
)
from app.services.pricing import booking_amount_paise, platform_fee_paise

router = APIRouter(prefix="/bookings", tags=["bookings"])


def as_utc(value: datetime) -> datetime:
    # SQLite drops the timezone; stored values are always UTC.
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def has_overlap(db: Session, companion_id: UUID, start: datetime, end: datetime) -> bool:
    active = db.scalars(
        select(Booking).where(
            Booking.companion_profile_id == companion_id,
            Booking.status.in_([BookingStatus.pending, BookingStatus.accepted]),
            Booking.starts_at < end,
        )
    )
    return any(
        as_utc(item.starts_at) + timedelta(minutes=item.duration_minutes) > start
        for item in active
    )


def is_available(db: Session, companion_id: UUID, start: datetime, end: datetime) -> bool:
    slot = db.scalar(
        select(Availability.id).where(
            Availability.companion_profile_id == companion_id,
            Availability.status == AvailabilityStatus.available,
            Availability.starts_at <= start,
            Availability.ends_at >= end,
        )
    )
    return slot is not None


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

    activity = next(
        (
            offered
            for offered in companion.available_activities
            if offered.casefold() == payload.activity.casefold()
        ),
        None,
    )
    if activity is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Activity is not offered.")

    starts_at = payload.starts_at.astimezone(timezone.utc)
    if starts_at <= datetime.now(timezone.utc):
        raise HTTPException(422, "Booking must start in the future.")

    ends_at = starts_at + timedelta(minutes=payload.duration_minutes)
    if has_overlap(db, companion.id, starts_at, ends_at):
        raise HTTPException(status.HTTP_409_CONFLICT, "Time slot is already taken.")

    if not is_available(db, companion.id, starts_at, ends_at):
        raise HTTPException(status.HTTP_409_CONFLICT, "Companion is not available then.")

    amount = booking_amount_paise(companion.hourly_rate_paise, payload.duration_minutes)
    booking = Booking(
        reference_id=f"TM-{uuid4().hex[:12].upper()}",
        customer_profile_id=user.customer_profile.id,
        companion_profile_id=companion.id,
        activity=activity,
        starts_at=starts_at,
        duration_minutes=payload.duration_minutes,
        amount_paise=amount,
        platform_fee_paise=platform_fee_paise(amount),
        status=BookingStatus.pending,
    )
    db.add(booking)
    db.commit()
    return booking


def owned_by(user: User):
    if user.role == UserRole.customer and user.customer_profile:
        return Booking.customer_profile_id == user.customer_profile.id
    if user.role == UserRole.companion and user.companion_profile:
        return Booking.companion_profile_id == user.companion_profile.id
    raise HTTPException(status.HTTP_403_FORBIDDEN, "A profile is required.")


@router.get("", response_model=list[BookingResponse])
def list_bookings(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Booking]:
    query = select(Booking).where(owned_by(user)).order_by(Booking.starts_at)
    return list(db.scalars(query))


def find_booking(db: Session, user: User, reference_id: str) -> Booking:
    query = (
        select(Booking)
        .where(Booking.reference_id == reference_id, owned_by(user))
        .with_for_update()
    )
    booking = db.scalar(query)
    if booking is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Booking not found.")
    return booking


@router.get("/{reference_id}", response_model=BookingResponse)
def get_booking(
    reference_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    return find_booking(db, user, reference_id)


def change_status(
    db: Session, booking: Booking, allowed: set[BookingStatus], new: BookingStatus
) -> Booking:
    if booking.status not in allowed:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"Booking is already {booking.status.value}.",
        )
    booking.status = new
    db.commit()
    return booking


@router.post("/{reference_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    reference_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    booking = find_booking(db, user, reference_id)
    active = {BookingStatus.pending, BookingStatus.accepted}
    return change_status(db, booking, active, BookingStatus.cancelled)


def respond(db: Session, user: User, reference_id: str, new: BookingStatus) -> Booking:
    if user.role != UserRole.companion:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the companion can respond.")
    booking = find_booking(db, user, reference_id)
    return change_status(db, booking, {BookingStatus.pending}, new)


@router.post("/{reference_id}/accept", response_model=BookingResponse)
def accept_booking(
    reference_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    return respond(db, user, reference_id, BookingStatus.accepted)


@router.post("/{reference_id}/decline", response_model=BookingResponse)
def decline_booking(
    reference_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    return respond(db, user, reference_id, BookingStatus.declined)
