from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.contracts import (
    CompanionProfileCreate,
    CompanionProfileResponse,
    CustomerProfileCreate,
    CustomerProfileResponse,
)
from app.database import get_db
from app.models import CompanionProfile, CustomerProfile, User, UserRole

router = APIRouter(prefix="/profiles", tags=["profiles"])


def save_profile(db: Session, user: User, role: UserRole, profile):
    if user.role != role:
        raise HTTPException(status.HTTP_403_FORBIDDEN, f"Only a {role.value} can do this.")
    db.add(profile)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Profile already exists.") from error
    return profile


@router.post("/customer", response_model=CustomerProfileResponse, status_code=201)
def create_customer_profile(
    payload: CustomerProfileCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CustomerProfile:
    profile = CustomerProfile(user_id=user.id, **payload.model_dump())
    return save_profile(db, user, UserRole.customer, profile)


@router.post("/companion", response_model=CompanionProfileResponse, status_code=201)
def create_companion_profile(
    payload: CompanionProfileCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CompanionProfile:
    profile = CompanionProfile(user_id=user.id, **payload.model_dump())
    return save_profile(db, user, UserRole.companion, profile)
