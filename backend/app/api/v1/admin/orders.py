from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.repositories.order_repo import OrderRepository
from app.schemas.order import (
    OnlineOrderOut,
    OnlineOrderPaymentUpdate,
    OnlineOrderStatusUpdate,
    OnlineOrderUpdate,
)
from app.services.billing_service import (
    set_online_order_completion,
    set_online_order_payment,
    update_online_order,
)

router = APIRouter(prefix="/online-orders")


@router.get("", response_model=List[OnlineOrderOut])
def list_online_orders(
    order_status: Optional[str] = Query(default="all", alias="status"),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    orders = OrderRepository(db).list_online_orders(order_status=order_status, q=q)
    return [OnlineOrderOut.model_validate(o) for o in orders]


@router.patch("/{order_id}", response_model=OnlineOrderOut)
def patch_online_order(
    order_id: str,
    payload: OnlineOrderUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = update_online_order(db, order_id, payload, actor.id)
    return OnlineOrderOut.model_validate(order)


@router.patch("/{order_id}/status", response_model=OnlineOrderOut)
def patch_online_order_status(
    order_id: str,
    payload: OnlineOrderStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = set_online_order_completion(db, order_id, payload.completed, actor.id)
    return OnlineOrderOut.model_validate(order)


@router.patch("/{order_id}/payment", response_model=OnlineOrderOut)
def patch_online_order_payment(
    order_id: str,
    payload: OnlineOrderPaymentUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = set_online_order_payment(
        db, order_id, payload.payment_status, payload.payment_method, actor.id
    )
    return OnlineOrderOut.model_validate(order)
