from datetime import date, datetime, timedelta
from enum import Enum
from typing import Literal
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, field_validator, model_validator


class UserRole(str, Enum):
    customer = "customer"
    companion = "companion"


class AvailabilityStatus(str, Enum):
    available = "available"
    booked = "booked"
    blocked = "blocked"


class BookingStatus(str, Enum):
    pending = "pending"
    accepted = "accepted"
    declined = "declined"
    cancelled = "cancelled"
    completed = "completed"


class PaymentStatus(str, Enum):
    unpaid = "unpaid"
    paid = "paid"
    failed = "failed"
    refund_pending = "refund_pending"
    refunded = "refunded"


class MessageSender(str, Enum):
    customer = "customer"
    companion = "companion"
    system = "system"


class ReportStatus(str, Enum):
    submitted = "submitted"
    under_review = "under_review"
    closed = "closed"


class ApiContract(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class HealthResponse(ApiContract):
    status: Literal["ok"] = "ok"
    database: Literal["ok"] = "ok"
    environment: str


class Credentials(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: str = Field(max_length=320, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=10, max_length=128)

    @field_validator("email", mode="before")
    @classmethod
    def strip_email(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("email")
    @classmethod
    def lowercase_email(cls, value: str) -> str:
        return value.lower()


class RegisterRequest(Credentials):
    role: UserRole


class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"


class UserResponse(ApiContract):
    id: UUID
    email: str
    role: UserRole
    is_active: bool
    created_at: datetime


class CustomerProfileResponse(ApiContract):
    id: UUID
    user_id: UUID
    full_name: str
    date_of_birth: date
    city: str
    bio: str
    interests: list[str]


class ProfileCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    date_of_birth: date
    city: str = Field(min_length=1, max_length=120)
    bio: str = Field(min_length=1, max_length=1000)
    interests: list[str] = Field(default_factory=list, max_length=20)

    @field_validator("interests")
    @classmethod
    def validate_interests(cls, values: list[str]) -> list[str]:
        if any(not value or len(value) > 80 for value in values):
            raise ValueError("Interests must contain 1 to 80 characters.")
        return values

    @field_validator("date_of_birth")
    @classmethod
    def must_be_adult(cls, born: date) -> date:
        today = date.today()
        age = today.year - born.year - ((today.month, today.day) < (born.month, born.day))
        if age < 18:
            raise ValueError("You must be at least 18 years old.")
        return born


class CustomerProfileCreate(ProfileCreate):
    full_name: str = Field(min_length=1, max_length=160)


class CompanionProfileCreate(ProfileCreate):
    display_name: str = Field(min_length=1, max_length=160)
    gender: str = Field(min_length=1, max_length=40)
    hourly_rate_paise: int = Field(gt=0, le=10_000_000)
    available_activities: list[str] = Field(min_length=1, max_length=20)

    @field_validator("available_activities")
    @classmethod
    def validate_activities(cls, values: list[str]) -> list[str]:
        if any(not value or len(value) > 80 for value in values):
            raise ValueError("Activities must contain 1 to 80 characters.")
        return values


class CompanionProfileResponse(ApiContract):
    id: UUID
    user_id: UUID
    display_name: str
    date_of_birth: date
    city: str
    gender: str
    bio: str
    hourly_rate_paise: int = Field(ge=0)
    interests: list[str]
    available_activities: list[str]
    public_profile: bool


class CompanionPublic(ApiContract):
    """What other users may see: no birth date or account ID."""

    id: UUID
    display_name: str
    city: str
    gender: str
    bio: str
    hourly_rate_paise: int
    interests: list[str]
    available_activities: list[str]


class AvailabilityCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    starts_at: AwareDatetime
    ends_at: AwareDatetime

    @model_validator(mode="after")
    def check_range(self):
        length = self.ends_at - self.starts_at
        if not timedelta(hours=1) <= length <= timedelta(hours=24):
            raise ValueError("A slot must last between 1 and 24 hours.")
        return self


class AvailabilityResponse(ApiContract):
    id: UUID
    companion_profile_id: UUID
    starts_at: datetime
    ends_at: datetime
    status: AvailabilityStatus


class BookingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    companion_profile_id: UUID
    activity: str = Field(min_length=1, max_length=160)
    starts_at: AwareDatetime
    duration_minutes: int = Field(ge=60, le=480, multiple_of=30)


class BookingResponse(ApiContract):
    id: UUID
    reference_id: str
    customer_profile_id: UUID
    companion_profile_id: UUID
    activity: str
    starts_at: datetime
    duration_minutes: int = Field(gt=0)
    amount_paise: int = Field(ge=0)
    platform_fee_paise: int = Field(ge=0)
    status: BookingStatus
    public_venue_name: str | None
    public_venue_area: str | None
    public_venue_agreed: bool


class PaymentResponse(ApiContract):
    id: UUID
    booking_id: UUID
    transaction_reference: str
    status: PaymentStatus
    booking_amount_paise: int = Field(ge=0)
    platform_fee_paise: int = Field(ge=0)
    total_paise: int = Field(ge=0)


class MessageResponse(ApiContract):
    id: UUID
    booking_id: UUID
    sender_user_id: UUID
    sender_role: MessageSender
    content: str
    sent_at: datetime
    read_at: datetime | None


class ReviewResponse(ApiContract):
    id: UUID
    booking_id: UUID
    customer_profile_id: UUID
    companion_profile_id: UUID
    rating: int = Field(ge=1, le=5)
    feedback: str
    created_at: datetime


class ReportResponse(ApiContract):
    id: UUID
    reporter_user_id: UUID
    reported_user_id: UUID
    booking_id: UUID | None
    reason: str
    details: str
    status: ReportStatus
    created_at: datetime


class ContractCatalogResponse(ApiContract):
    customer_profile: CustomerProfileResponse | None = None
    companion_profile: CompanionProfileResponse | None = None
    availability: AvailabilityResponse | None = None
    booking: BookingResponse | None = None
    payment: PaymentResponse | None = None
    message: MessageResponse | None = None
    review: ReviewResponse | None = None
    report: ReportResponse | None = None
