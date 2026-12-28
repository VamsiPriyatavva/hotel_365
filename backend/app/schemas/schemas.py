import re
from datetime import date, datetime, timedelta, timezone
from typing import Any, List, Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

PHONE_REGEX = re.compile(r"^\+?[0-9][0-9\s-]{8,14}$")
TIME_REGEX = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

EVENT_TYPES = ("Wedding", "Birthday", "Family function", "Office event", "Other")
ORDER_TYPES = Literal["dine_in", "takeaway"]
PAYMENT_METHODS = Literal["cash", "upi", "card"]
PAYMENT_STATUSES = Literal["unpaid", "paid"]
RESERVATION_STATUSES = Literal["new", "confirmed", "declined"]
CATERING_STATUSES = Literal["new", "menu_agreed", "rejected"]
USER_ROLES = Literal["customer", "owner", "admin"]


def today_ist() -> date:
    ist = timezone(timedelta(hours=5, minutes=30))
    return datetime.now(ist).date()


def validate_phone(value: str) -> str:
    cleaned = value.strip()
    if not PHONE_REGEX.match(cleaned):
        raise ValueError("Please enter a valid phone number")
    return cleaned


def validate_future_or_today(value: date) -> date:
    if value < today_ist():
        raise ValueError("Please choose today or a future date")
    return value


# === AUTH ===
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(default="", max_length=120)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=10, max_length=256)
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


# === MENU ===
class MenuCategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    image_url: Optional[str] = None
    sort_order: int
    item_count: int = 0


class MenuItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    price: int
    category: str
    category_slug: str
    veg: bool
    image_url: Optional[str] = None
    is_available: bool
    sort_order: int


class MenuItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    category: str = Field(min_length=2, max_length=100)
    description: str = Field(default="", max_length=600)
    price: int = Field(ge=0, le=100000)
    veg: bool = True
    image_url: Optional[str] = Field(default=None, max_length=500)
    is_available: bool = True


class MenuItemUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=600)
    price: Optional[int] = Field(default=None, ge=0, le=100000)
    veg: Optional[bool] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    is_available: Optional[bool] = None


# === ORDERS & BILLS ===
class OrderLineInput(BaseModel):
    item_id: str = Field(min_length=1, max_length=120)
    quantity: int = Field(ge=1, le=200)


class OrderLineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_item_id: Optional[str] = None
    item_name: str
    unit_price: int
    quantity: int
    line_total: int


class OnlineOrderCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str
    notes: str = Field(default="", max_length=500)
    takeaway: bool = True
    payment: Literal["cash"] = "cash"
    items: List[OrderLineInput] = Field(min_length=1, max_length=100)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        c = v.strip()
        if len(c) < 2:
            raise ValueError("Please enter your name")
        return c

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_phone(v)


class OnlineOrderUpdate(BaseModel):
    notes: Optional[str] = Field(default=None, max_length=500)
    takeaway: Optional[bool] = None
    items: Optional[List[OrderLineInput]] = Field(default=None, min_length=1, max_length=100)


class OnlineOrderStatusUpdate(BaseModel):
    completed: bool


class OnlineOrderPaymentUpdate(BaseModel):
    payment_status: PAYMENT_STATUSES
    payment_method: Optional[PAYMENT_METHODS] = None


class OnlineOrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    bill_seq: int
    bill_reference: str
    customer_name: str
    customer_phone: str
    notes: str
    order_type: str
    payment_method: str
    payment_status: str
    total_amount: int
    completed_at: Optional[datetime] = None
    created_at: datetime
    items: List[OrderLineOut] = []


class CounterBillCreate(BaseModel):
    customer_name: str = Field(default="Walk-in", max_length=100)
    customer_phone: str = Field(default="", max_length=24)
    order_type: ORDER_TYPES = "dine_in"
    payment_method: PAYMENT_METHODS = "cash"
    notes: str = Field(default="", max_length=500)
    items: List[OrderLineInput] = Field(min_length=1, max_length=100)

    @field_validator("customer_phone")
    @classmethod
    def check_optional_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            return ""
        return validate_phone(cleaned)


class CounterBillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    bill_seq: int
    bill_reference: str
    customer_name: str
    customer_phone: str
    order_type: str
    payment_method: str
    notes: str
    total_amount: int
    created_by: Optional[str] = None
    created_at: datetime
    items: List[OrderLineOut] = []


# === RESERVATIONS ===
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
        c = v.strip()
        if len(c) < 2:
            raise ValueError("Please enter your name")
        return c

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


# === CATERING ===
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
        c = v.strip()
        if len(c) < 2:
            raise ValueError("Please enter your name")
        return c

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


# === OWNERS ===
class OwnerGrantRequest(BaseModel):
    email: EmailStr


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    actor_id: Optional[str]
    action: str
    entity_type: str
    entity_id: str
    details: Optional[dict[str, Any]] = None
    created_at: datetime
