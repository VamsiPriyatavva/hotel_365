import re
from datetime import date
from typing import Literal

from app.utils.datetime_utils import today_ist

PHONE_REGEX = re.compile(r"^\+?[0-9][0-9\s-]{8,14}$")
TIME_REGEX = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

ORDER_TYPES = Literal["dine_in", "takeaway"]
PAYMENT_METHODS = Literal["cash", "upi", "card"]
PAYMENT_STATUSES = Literal["unpaid", "paid"]
RESERVATION_STATUSES = Literal["new", "confirmed", "declined"]
CATERING_STATUSES = Literal["new", "menu_agreed", "rejected"]


def validate_phone(value: str) -> str:
    cleaned = value.strip()
    if not PHONE_REGEX.match(cleaned):
        raise ValueError("Please enter a valid phone number")
    return cleaned


def validate_future_or_today(value: date) -> date:
    if value < today_ist():
        raise ValueError("Please choose today or a future date")
    return value


def validate_non_empty_name(value: str) -> str:
    cleaned = value.strip()
    if len(cleaned) < 2:
        raise ValueError("Please enter your name")
    return cleaned
