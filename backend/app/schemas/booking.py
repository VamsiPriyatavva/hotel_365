from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.validators import (
    CATERING_STATUSES,
    RESERVATION_STATUSES,
    TIME_REGEX,
    validate_future_or_today,
    validate_non_empty_name,
    validate_phone,
)


class ReservationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str
    date: date
    time: str
    guests: int = Field(ge=1, le=50)
    notes: str = Field(default="", max_length=500)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        return validate_non_empty_name(v)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_phone(v)

    @field_validator("date")
    @classmethod
    def check_date(cls, v: date) -> date:
        return validate_future_or_today(v)

    @field_validator("time")
    @classmethod
    def check_time(cls, v: str) -> str:
        if not TIME_REGEX.match(v.strip()):
            raise ValueError("Please choose a time")
        return v.strip()


class ReservationStatusUpdate(BaseModel):
    status: RESERVATION_STATUSES


class ReservationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    phone: str
    reservation_date: date
    reservation_time: str
    guests: int
    notes: str
    booking_fee: int
    status: str
    created_at: datetime
    updated_at: datetime


class CateringCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str
    event_type: Literal["Wedding", "Birthday", "Family function", "Office event", "Other"]
    date: date
    guests: int = Field(ge=10, le=5000)
    details: str = Field(default="", max_length=1000)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        return validate_non_empty_name(v)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_phone(v)

    @field_validator("date")
    @classmethod
    def check_date(cls, v: date) -> date:
        return validate_future_or_today(v)


class CateringStatusUpdate(BaseModel):
    status: CATERING_STATUSES
    agreed_menu_notes: Optional[str] = Field(default=None, max_length=2000)


class CateringOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    phone: str
    event_type: str
    event_date: date
    guests: int
    details: str
    agreed_menu_notes: str
    status: str
    created_at: datetime
    updated_at: datetime
