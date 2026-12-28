from typing import List, Tuple

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.order import CounterBill, OnlineOrder
from app.repositories.audit_repo import AuditRepository
from app.repositories.menu_repo import MenuRepository
from app.repositories.order_repo import OrderRepository
from app.schemas.order import CounterBillCreate, OnlineOrderCreate, OnlineOrderUpdate, OrderLineInput
from app.utils.datetime_utils import utc_now


def format_bill_ref(series: str, seq: int) -> str:
    return f"{series}-{seq:06d}"


def resolve_order_lines(db: Session, lines: List[OrderLineInput]) -> Tuple[List[dict], int]:
    """Merge duplicate dish IDs and compute authoritative totals from database prices."""
    merged: dict[str, int] = {}
    for line in lines:
        merged[line.item_id] = merged.get(line.item_id, 0) + line.quantity

    items = MenuRepository(db).get_available_items_by_ids(list(merged.keys()))
    by_id = {item.id: item for item in items}

    missing = [item_id for item_id in merged if item_id not in by_id]
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Some dishes are unavailable: {', '.join(missing[:5])}",
        )

    resolved: List[dict] = []
    grand_total = 0
    for item_id, qty in merged.items():
        dish = by_id[item_id]
        line_total = int(dish.price) * int(qty)
        grand_total += line_total
        resolved.append(
            {
                "menu_item_id": dish.id,
                "item_name": dish.name,
                "unit_price": int(dish.price),
                "quantity": int(qty),
                "line_total": line_total,
            }
        )
    return resolved, grand_total


def create_online_order(db: Session, payload: OnlineOrderCreate) -> OnlineOrder:
    order_repo = OrderRepository(db)
    resolved_lines, total_amount = resolve_order_lines(db, payload.items)
    seq = order_repo.next_sequence_value("ONL")
    order = OnlineOrder(
        bill_seq=seq,
        bill_reference=format_bill_ref("ONL", seq),
        customer_name=payload.name,
        customer_phone=payload.phone,
        notes=payload.notes.strip(),
        order_type="takeaway" if payload.takeaway else "dine_in",
        payment_method=payload.payment,
        payment_status="unpaid",
        total_amount=total_amount,
    )
    order_repo.add_online_order(order, resolved_lines)
    db.commit()
    return order_repo.get_online_order_by_id(order.id)  # type: ignore[return-value]


def update_online_order(
    db: Session, order_id: str, payload: OnlineOrderUpdate, actor_id: str
) -> OnlineOrder:
    order_repo = OrderRepository(db)
    order = order_repo.get_online_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    if payload.notes is not None:
        order.notes = payload.notes.strip()
    if payload.takeaway is not None:
        order.order_type = "takeaway" if payload.takeaway else "dine_in"
    if payload.items is not None:
        resolved_lines, total_amount = resolve_order_lines(db, payload.items)
        order_repo.replace_online_order_items(order.id, resolved_lines)
        order.total_amount = total_amount

    AuditRepository(db).record(actor_id, "online_order.update", "online_order", order.id)
    db.commit()
    return order_repo.get_online_order_by_id(order.id)  # type: ignore[return-value]


def set_online_order_completion(
    db: Session, order_id: str, completed: bool, actor_id: str
) -> OnlineOrder:
    order_repo = OrderRepository(db)
    order = order_repo.get_online_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.completed_at = utc_now() if completed else None
    AuditRepository(db).record(
        actor_id, "online_order.status", "online_order", order.id, {"completed": completed}
    )
    db.commit()
    db.refresh(order)
    return order


def set_online_order_payment(
    db: Session,
    order_id: str,
    payment_status: str,
    payment_method: str | None,
    actor_id: str,
) -> OnlineOrder:
    order_repo = OrderRepository(db)
    order = order_repo.get_online_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.payment_status = payment_status
    if payment_method:
        order.payment_method = payment_method
    AuditRepository(db).record(
        actor_id,
        "online_order.payment",
        "online_order",
        order.id,
        {"payment_status": payment_status, "payment_method": order.payment_method},
    )
    db.commit()
    db.refresh(order)
    return order


def create_counter_bill(
    db: Session, payload: CounterBillCreate, actor_id: str
) -> CounterBill:
    order_repo = OrderRepository(db)
    resolved_lines, total_amount = resolve_order_lines(db, payload.items)
    seq = order_repo.next_sequence_value("OFF")
    bill = CounterBill(
        bill_seq=seq,
        bill_reference=format_bill_ref("OFF", seq),
        customer_name=payload.customer_name.strip() or "Walk-in",
        customer_phone=payload.customer_phone.strip(),
        order_type=payload.order_type,
        payment_method=payload.payment_method,
        notes=payload.notes.strip(),
        total_amount=total_amount,
        created_by=actor_id,
    )
    order_repo.add_counter_bill(bill, resolved_lines)
    AuditRepository(db).record(
        actor_id,
        "counter_bill.create",
        "counter_bill",
        bill.id,
        {"bill_reference": bill.bill_reference, "total": total_amount},
    )
    db.commit()
    return order_repo.get_counter_bill_by_id(bill.id)  # type: ignore[return-value]


def soft_delete_counter_bill(db: Session, bill_id: str, actor_id: str) -> str:
    order_repo = OrderRepository(db)
    bill = order_repo.get_counter_bill_by_id(bill_id)
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bill not found.")

    bill.deleted_at = utc_now()
    AuditRepository(db).record(
        actor_id,
        "counter_bill.delete",
        "counter_bill",
        bill.id,
        {"bill_reference": bill.bill_reference},
    )
    db.commit()
    return bill.bill_reference
