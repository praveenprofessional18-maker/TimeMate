from fastapi import APIRouter, Depends
from sqlalchemy import select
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
def list_companions(db: Session = Depends(get_db)) -> list[CompanionProfile]:
    query = visible_companions()
    return list(db.scalars(query))
