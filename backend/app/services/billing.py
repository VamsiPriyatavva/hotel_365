from typing import List, Tuple

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.models import BillCounter, MenuItem, OwnerAuditLog
from app.schemas.schemas import OrderLineInput


def next_bill_reference(db: Session, series: str) -> Tuple[int, str]:
    """Atomically increment sequential bill counter for ONL / OFF bill series."""
    stmt = select(BillCounter).where(BillCounter.series == series)
    if db.bind and db.bind.dialect.name == "postgresql":
        stmt = stmt.with_for_update()

    counter = db.execute(stmt).scalar_one_or_none()
    if counter is None:
        counter = BillCounter(series=series, last_value=1)
        db.add(counter)
        db.flush()
    else:
        counter.last_value += 1
        db.flush()

    seq = int(counter.last_value)
    return seq, f"{series}-{seq:06d}"


def resolve_order_lines(
    db: Session, lines: List[OrderLineInput]
) -> Tuple[List[dict], int]:
    """Merge duplicate dish IDs and calculate authoritative prices from PostgreSQL."""
    merged: dict[str, int] = {}
    for line in lines:
        merged[line.item_id] = merged.get(line.item_id, 0) + line.quantity

    items = (
        db.query(MenuItem)
        .filter(MenuItem.id.in_(list(merged.keys())), MenuItem.is_available.is_(True))
        .all()
    )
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
        menu_item = by_id[item_id]
        line_total = int(menu_item.price) * int(qty)
        grand_total += line_total
        resolved.append(
            {
                "menu_item_id": menu_item.id,
                "item_name": menu_item.name,
                "unit_price": int(menu_item.price),
                "quantity": int(qty),
                "line_total": line_total,
            }
        )

    return resolved, grand_total


def write_audit_log(
    db: Session,
    actor_id: str | None,
    action: str,
    entity_type: str,
    entity_id: str,
    details: dict | None = None,
) -> None:
    db.add(
        OwnerAuditLog(
            actor_id=actor_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=details,
        )
    )
