from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.api.routes.companions import find_companion
from app.contracts import AvailabilityCreate, AvailabilityResponse
from app.database import get_db
from app.models import Availability, AvailabilityStatus, CompanionProfile, User

router = APIRouter(tags=["availability"])


def own_profile(db: Session, user: User) -> CompanionProfile:
    profile = db.scalar(
        select(CompanionProfile)
        .where(CompanionProfile.user_id == user.id)
        .with_for_update()
    )
    if profile is None:
        raise HTTPException(403, "A companion profile is required.")
    return profile


@router.post("/availability", response_model=AvailabilityResponse, status_code=201)
def add_availability(
    payload: AvailabilityCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Availability:
    profile = own_profile(db, user)
    start = payload.starts_at.astimezone(timezone.utc)
    end = payload.ends_at.astimezone(timezone.utc)
    if start <= datetime.now(timezone.utc):
        raise HTTPException(422, "A slot must start in the future.")
    overlap = db.scalar(
        select(Availability.id).where(
            Availability.companion_profile_id == profile.id,
            Availability.starts_at < end,
            Availability.ends_at > start,
        )
    )
    if overlap:
        raise HTTPException(409, "This overlaps an existing slot.")
    slot = Availability(
        companion_profile_id=profile.id,
        starts_at=start,
        ends_at=end,
        status=AvailabilityStatus.available,
    )
    db.add(slot)
    db.commit()
    return slot


@router.get(
    "/companions/{companion_id}/availability",
    response_model=list[AvailabilityResponse],
    dependencies=[Depends(get_current_user)],
)
def list_availability(companion_id: UUID, db: Session = Depends(get_db)) -> list[Availability]:
    find_companion(db, companion_id)
    query = (
        select(Availability)
        .where(
            Availability.companion_profile_id == companion_id,
            Availability.status == AvailabilityStatus.available,
            Availability.ends_at > datetime.now(timezone.utc),
        )
        .order_by(Availability.starts_at)
    )
    return list(db.scalars(query))


@router.delete("/availability/{slot_id}", status_code=204)
def delete_availability(
    slot_id: UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    profile = own_profile(db, user)
    slot = db.get(Availability, slot_id)
    if slot is None or slot.companion_profile_id != profile.id:
        raise HTTPException(404, "Slot not found.")
    db.delete(slot)
    db.commit()
