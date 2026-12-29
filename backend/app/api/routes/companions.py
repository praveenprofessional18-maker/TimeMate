from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.contracts import CompanionPublic
from app.database import get_db
from app.models import CompanionProfile, User

router = APIRouter(
    prefix="/companions",
    tags=["companions"],
    dependencies=[Depends(get_current_user)],
)


def visible_companions():
    return (
        select(CompanionProfile)
        .join(CompanionProfile.user)
        .where(CompanionProfile.public_profile.is_(True), User.is_active.is_(True))
        .order_by(CompanionProfile.display_name, CompanionProfile.id)
    )


@router.get("", response_model=list[CompanionPublic])
def list_companions(
    city: str | None = None,
    activity: str | None = None,
    max_rate_paise: int | None = Query(default=None, gt=0),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[CompanionProfile]:
    query = visible_companions()
    if city:
        query = query.where(func.lower(CompanionProfile.city) == city.strip().lower())
    if max_rate_paise:
        query = query.where(CompanionProfile.hourly_rate_paise <= max_rate_paise)
    if activity:
        # Filtered in Python so SQLite and PostgreSQL behave the same.
        wanted = activity.strip().lower()
        companions = list(db.scalars(query))
        companions = [
            c for c in companions
            if wanted in (item.lower() for item in c.available_activities)
        ]
        return companions[offset : offset + limit]
    return list(db.scalars(query.offset(offset).limit(limit)))


def find_companion(db: Session, companion_id: UUID) -> CompanionProfile:
    companion = db.scalar(visible_companions().where(CompanionProfile.id == companion_id))
    if companion is None:
        raise HTTPException(404, "Companion not found.")
    return companion


@router.get("/{companion_id}", response_model=CompanionPublic)
def get_companion(companion_id: UUID, db: Session = Depends(get_db)) -> CompanionProfile:
    return find_companion(db, companion_id)
