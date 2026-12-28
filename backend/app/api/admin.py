import re
import uuid
from datetime import date, datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload, selectinload

from app.api.menu import serialize_item
from app.core.config import settings
from app.core.deps import require_owner
from app.database.session import get_db
from app.models.models import (
    CateringEnquiry,
    CounterBill,
    CounterBillItem,
    MenuCategory,
    MenuItem,
    OnlineOrder,
    OnlineOrderItem,
    OwnerAuditLog,
    Reservation,
    User,
)
from app.schemas.schemas import (
    AuditLogOut,
    CateringOut,
    CateringStatusUpdate,
    CounterBillCreate,
    CounterBillOut,
    MenuItemCreate,
    MenuItemOut,
    MenuItemUpdate,
    OnlineOrderOut,
    OnlineOrderPaymentUpdate,
    OnlineOrderStatusUpdate,
    OnlineOrderUpdate,
    OwnerGrantRequest,
    ReservationOut,
    ReservationStatusUpdate,
    UserOut,
)
from app.services.analytics import compute_sales_analytics, search_bills
from app.services.billing import next_bill_reference, resolve_order_lines, write_audit_log

router = APIRouter(
    prefix="/admin",
    tags=["Admin (Owner RBAC)"],
    dependencies=[Depends(require_owner)],
)


def _slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.lower().strip()).strip("-")
    return cleaned or f"dish-{uuid.uuid4().hex[:6]}"


# === ANALYTICS & BILL SEARCH ===
@router.get("/analytics")
def get_analytics(
    from_date: Optional[date] = Query(default=None, alias="from"),
    to_date: Optional[date] = Query(default=None, alias="to"),
    days: Optional[int] = Query(default=None, ge=1, le=3650),
    service_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
) -> dict:
    return compute_sales_analytics(db, from_date, to_date, days, service_type)


@router.get("/bills/search")
def find_bills(q: str = Query(min_length=1, max_length=100), db: Session = Depends(get_db)) -> dict:
    return {"query": q, "results": search_bills(db, q)}


# === ONLINE ORDERS ===
@router.get("/online-orders", response_model=List[OnlineOrderOut])
def list_online_orders(
    order_status: Optional[str] = Query(default="all", alias="status"),
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(OnlineOrder).options(selectinload(OnlineOrder.items))
    if order_status == "open":
        query = query.filter(OnlineOrder.completed_at.is_(None))
    elif order_status == "completed":
        query = query.filter(OnlineOrder.completed_at.is_not(None))

    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(
            (OnlineOrder.bill_reference.ilike(like))
            | (OnlineOrder.customer_name.ilike(like))
            | (OnlineOrder.customer_phone.ilike(like))
        )

    orders = query.order_by(OnlineOrder.created_at.desc()).limit(200).all()
    return [OnlineOrderOut.model_validate(o) for o in orders]


@router.patch("/online-orders/{order_id}", response_model=OnlineOrderOut)
def update_online_order(
    order_id: str,
    payload: OnlineOrderUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = (
        db.query(OnlineOrder)
        .options(selectinload(OnlineOrder.items))
        .filter(OnlineOrder.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    if payload.notes is not None:
        order.notes = payload.notes.strip()
    if payload.takeaway is not None:
        order.order_type = "takeaway" if payload.takeaway else "dine_in"
    if payload.items is not None:
        resolved_lines, total_amount = resolve_order_lines(db, payload.items)
        db.query(OnlineOrderItem).filter(OnlineOrderItem.order_id == order.id).delete()
        for line in resolved_lines:
            db.add(OnlineOrderItem(order_id=order.id, **line))
        order.total_amount = total_amount

    write_audit_log(db, actor.id, "online_order.update", "online_order", order.id)
    db.commit()
    db.refresh(order)
    return OnlineOrderOut.model_validate(order)


@router.patch("/online-orders/{order_id}/status", response_model=OnlineOrderOut)
def set_online_order_status(
    order_id: str,
    payload: OnlineOrderStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = (
        db.query(OnlineOrder)
        .options(selectinload(OnlineOrder.items))
        .filter(OnlineOrder.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.completed_at = datetime.now(timezone.utc) if payload.completed else None
    write_audit_log(
        db,
        actor.id,
        "online_order.status",
        "online_order",
        order.id,
        {"completed": payload.completed},
    )
    db.commit()
    db.refresh(order)
    return OnlineOrderOut.model_validate(order)


@router.patch("/online-orders/{order_id}/payment", response_model=OnlineOrderOut)
def set_online_order_payment(
    order_id: str,
    payload: OnlineOrderPaymentUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    order = (
        db.query(OnlineOrder)
        .options(selectinload(OnlineOrder.items))
        .filter(OnlineOrder.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")

    order.payment_status = payload.payment_status
    if payload.payment_method:
        order.payment_method = payload.payment_method

    write_audit_log(
        db,
        actor.id,
        "online_order.payment",
        "online_order",
        order.id,
        {"payment_status": payload.payment_status, "payment_method": order.payment_method},
    )
    db.commit()
    db.refresh(order)
    return OnlineOrderOut.model_validate(order)


# === COUNTER / OFFLINE BILLS ===
@router.get("/counter-bills", response_model=List[CounterBillOut])
def list_counter_bills(
    q: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = (
        db.query(CounterBill)
        .options(selectinload(CounterBill.items))
        .filter(CounterBill.deleted_at.is_(None))
    )
    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(
            (CounterBill.bill_reference.ilike(like))
            | (CounterBill.customer_name.ilike(like))
            | (CounterBill.customer_phone.ilike(like))
        )

    bills = query.order_by(CounterBill.created_at.desc()).limit(200).all()
    return [CounterBillOut.model_validate(b) for b in bills]


@router.post("/counter-bills", response_model=CounterBillOut, status_code=status.HTTP_201_CREATED)
def create_counter_bill(
    payload: CounterBillCreate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    resolved_lines, total_amount = resolve_order_lines(db, payload.items)
    bill_seq, bill_reference = next_bill_reference(db, "OFF")

    bill = CounterBill(
        bill_seq=bill_seq,
        bill_reference=bill_reference,
        customer_name=payload.customer_name.strip() or "Walk-in",
        customer_phone=payload.customer_phone.strip(),
        order_type=payload.order_type,
        payment_method=payload.payment_method,
        notes=payload.notes.strip(),
        total_amount=total_amount,
        created_by=actor.id,
    )
    db.add(bill)
    db.flush()

    for line in resolved_lines:
        db.add(CounterBillItem(bill_id=bill.id, **line))

    write_audit_log(
        db,
        actor.id,
        "counter_bill.create",
        "counter_bill",
        bill.id,
        {"bill_reference": bill.bill_reference, "total": total_amount},
    )
    db.commit()

    created = (
        db.query(CounterBill)
        .options(selectinload(CounterBill.items))
        .filter(CounterBill.id == bill.id)
        .one()
    )
    return CounterBillOut.model_validate(created)


@router.get("/counter-bills/{bill_id}", response_model=CounterBillOut)
def get_counter_bill(bill_id: str, db: Session = Depends(get_db)):
    bill = (
        db.query(CounterBill)
        .options(selectinload(CounterBill.items))
        .filter(CounterBill.id == bill_id, CounterBill.deleted_at.is_(None))
        .first()
    )
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bill not found.")
    return CounterBillOut.model_validate(bill)


@router.delete("/counter-bills/{bill_id}")
def delete_counter_bill(
    bill_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    """Soft-delete counter bill so financial audit trails are preserved."""
    bill = (
        db.query(CounterBill)
        .filter(CounterBill.id == bill_id, CounterBill.deleted_at.is_(None))
        .first()
    )
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bill not found.")

    bill.deleted_at = datetime.now(timezone.utc)
    write_audit_log(
        db,
        actor.id,
        "counter_bill.delete",
        "counter_bill",
        bill.id,
        {"bill_reference": bill.bill_reference},
    )
    db.commit()
    return {"deleted": True, "bill_reference": bill.bill_reference}


# === MENU MANAGEMENT ===
@router.post("/menu/items", response_model=MenuItemOut, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    payload: MenuItemCreate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    cat = (
        db.query(MenuCategory)
        .filter(
            (func.lower(MenuCategory.name) == payload.category.strip().lower())
            | (func.lower(MenuCategory.slug) == payload.category.strip().lower())
        )
        .first()
    )
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please choose a valid menu section.",
        )

    base_id = _slugify(payload.name)
    item_id = base_id
    suffix = 2
    while db.get(MenuItem, item_id) is not None:
        item_id = f"{base_id}-{suffix}"
        suffix += 1

    max_order = db.query(func.max(MenuItem.sort_order)).scalar() or 0
    item = MenuItem(
        id=item_id,
        category_id=cat.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        price=payload.price,
        is_veg=payload.veg,
        image_url=payload.image_url or cat.image_url,
        is_available=payload.is_available,
        sort_order=int(max_order) + 1,
    )
    db.add(item)
    write_audit_log(db, actor.id, "menu_item.create", "menu_item", item.id, {"name": item.name})
    db.commit()

    created = (
        db.query(MenuItem)
        .options(joinedload(MenuItem.category_rel))
        .filter(MenuItem.id == item.id)
        .one()
    )
    return serialize_item(created)


@router.patch("/menu/items/{item_id}", response_model=MenuItemOut)
def update_menu_item(
    item_id: str,
    payload: MenuItemUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    item = (
        db.query(MenuItem)
        .options(joinedload(MenuItem.category_rel))
        .filter(MenuItem.id == item_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found.")

    if payload.category is not None:
        cat = (
            db.query(MenuCategory)
            .filter(
                (func.lower(MenuCategory.name) == payload.category.strip().lower())
                | (func.lower(MenuCategory.slug) == payload.category.strip().lower())
            )
            .first()
        )
        if not cat:
            raise HTTPException(status_code=400, detail="Please choose a valid menu section.")
        item.category_id = cat.id

    if payload.name is not None:
        item.name = payload.name.strip()
    if payload.description is not None:
        item.description = payload.description.strip()
    if payload.price is not None:
        item.price = payload.price
    if payload.veg is not None:
        item.is_veg = payload.veg
    if payload.image_url is not None:
        item.image_url = payload.image_url
    if payload.is_available is not None:
        item.is_available = payload.is_available

    write_audit_log(db, actor.id, "menu_item.update", "menu_item", item.id, {"price": item.price})
    db.commit()

    updated = (
        db.query(MenuItem)
        .options(joinedload(MenuItem.category_rel))
        .filter(MenuItem.id == item.id)
        .one()
    )
    return serialize_item(updated)


@router.delete("/menu/items/{item_id}")
def delete_menu_item(
    item_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    item = db.get(MenuItem, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found.")
    # Soft-disable so historic order references stay valid
    item.is_available = False
    write_audit_log(db, actor.id, "menu_item.archive", "menu_item", item.id)
    db.commit()
    return {"archived": True, "id": item.id}


# === DISH PHOTO UPLOAD (replaces Supabase `dish-photos` bucket) ===
def _detect_image_extension(content: bytes) -> Optional[str]:
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if content.startswith(b"RIFF") and content[8:12] == b"WEBP":
        return ".webp"
    return None


@router.post("/uploads/dish-photo")
async def upload_dish_photo(
    file: UploadFile = File(...),
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"Image must be smaller than {settings.MAX_UPLOAD_MB} MB.",
        )

    ext = _detect_image_extension(content)
    if ext is None:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG, PNG, or WebP images are allowed.",
        )

    filename = f"{uuid.uuid4().hex}{ext}"
    dest = settings.upload_path / filename
    dest.write_bytes(content)

    write_audit_log(db, actor.id, "upload.dish_photo", "upload", filename)
    db.commit()
    return {"url": f"/uploads/{filename}", "filename": filename, "size": len(content)}


# === RESERVATIONS ===
@router.get("/reservations", response_model=List[ReservationOut])
def list_reservations(
    res_status: Optional[str] = Query(default="all", alias="status"),
    db: Session = Depends(get_db),
):
    query = db.query(Reservation)
    if res_status in ("new", "confirmed", "declined"):
        query = query.filter(Reservation.status == res_status)
    rows = query.order_by(Reservation.reservation_date.desc(), Reservation.created_at.desc()).all()
    return [ReservationOut.model_validate(r) for r in rows]


@router.patch("/reservations/{reservation_id}", response_model=ReservationOut)
def update_reservation_status(
    reservation_id: str,
    payload: ReservationStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    row = db.get(Reservation, reservation_id)
    if not row:
        raise HTTPException(status_code=404, detail="Reservation not found.")
    row.status = payload.status
    row.updated_by = actor.id
    write_audit_log(
        db, actor.id, "reservation.status", "reservation", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return ReservationOut.model_validate(row)


# === CATERING ENQUIRIES ===
@router.get("/catering", response_model=List[CateringOut])
def list_catering(
    cat_status: Optional[str] = Query(default="all", alias="status"),
    db: Session = Depends(get_db),
):
    query = db.query(CateringEnquiry)
    if cat_status in ("new", "menu_agreed", "rejected"):
        query = query.filter(CateringEnquiry.status == cat_status)
    rows = query.order_by(CateringEnquiry.event_date.desc(), CateringEnquiry.created_at.desc()).all()
    return [CateringOut.model_validate(r) for r in rows]


@router.patch("/catering/{enquiry_id}", response_model=CateringOut)
def update_catering_status(
    enquiry_id: str,
    payload: CateringStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    row = db.get(CateringEnquiry, enquiry_id)
    if not row:
        raise HTTPException(status_code=404, detail="Catering enquiry not found.")
    row.status = payload.status
    if payload.agreed_menu_notes is not None:
        row.agreed_menu_notes = payload.agreed_menu_notes.strip()
    row.updated_by = actor.id
    write_audit_log(
        db, actor.id, "catering.status", "catering_enquiry", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return CateringOut.model_validate(row)


# === OWNER ACCESS MANAGEMENT ===
@router.get("/owners", response_model=List[UserOut])
def list_owners(db: Session = Depends(get_db)):
    owners = (
        db.query(User)
        .filter(User.role.in_(("owner", "admin")))
        .order_by(User.created_at.asc())
        .all()
    )
    return [UserOut.model_validate(u) for u in owners]


@router.post("/owners", response_model=UserOut)
def grant_owner_access(
    payload: OwnerGrantRequest,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account exists for that email yet. Ask them to register first.",
        )
    user.role = "owner"
    write_audit_log(db, actor.id, "owner.grant", "user", user.id, {"email": email})
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.delete("/owners/{user_id}")
def revoke_owner_access(
    user_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    if user_id == actor.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot remove your own Admin access.",
        )
    user = db.get(User, user_id)
    if not user or user.role not in ("owner", "admin"):
        raise HTTPException(status_code=404, detail="Owner account not found.")

    owner_count = db.query(User).filter(User.role.in_(("owner", "admin"))).count()
    if owner_count <= 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one owner account must remain.",
        )

    user.role = "customer"
    write_audit_log(db, actor.id, "owner.revoke", "user", user.id, {"email": user.email})
    db.commit()
    return {"revoked": True, "email": user.email}


# === AUDIT LOG ===
@router.get("/audit-logs", response_model=List[AuditLogOut])
def list_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(OwnerAuditLog).order_by(OwnerAuditLog.created_at.desc()).limit(100).all()
    return [AuditLogOut.model_validate(log) for log in logs]
