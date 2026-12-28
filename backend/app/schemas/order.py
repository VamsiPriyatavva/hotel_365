from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.validators import (
    ORDER_TYPES,
    PAYMENT_METHODS,
    PAYMENT_STATUSES,
    validate_non_empty_name,
    validate_phone,
)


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
        return validate_non_empty_name(v)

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
        return validate_phone(cleaned) if cleaned else ""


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
