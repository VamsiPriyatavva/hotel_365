from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session, selectinload

from app.database.session import get_db
from app.models.models import (
    CateringEnquiry,
    OnlineOrder,
    OnlineOrderItem,
    Reservation,
)
from app.schemas.schemas import (
    CateringCreate,
    CateringOut,
    OnlineOrderCreate,
    OnlineOrderOut,
    ReservationCreate,
    ReservationOut,
)
from app.services.billing import next_bill_reference, resolve_order_lines

router = APIRouter(tags=["Public Enquiries & Orders"])


@router.post("/orders", response_model=OnlineOrderOut, status_code=status.HTTP_201_CREATED)
def create_online_order(payload: OnlineOrderCreate, db: Session = Depends(get_db)):
    """Place a customer order. Unit prices and totals are strictly computed on the server."""
    resolved_lines, total_amount = resolve_order_lines(db, payload.items)
    bill_seq, bill_reference = next_bill_reference(db, "ONL")

    order = OnlineOrder(
        bill_seq=bill_seq,
        bill_reference=bill_reference,
        customer_name=payload.name,
        customer_phone=payload.phone,
        notes=payload.notes.strip(),
        order_type="takeaway" if payload.takeaway else "dine_in",
        payment_method=payload.payment,
        payment_status="unpaid",
        total_amount=total_amount,
    )
    db.add(order)
    db.flush()

    for line in resolved_lines:
        db.add(OnlineOrderItem(order_id=order.id, **line))

    db.commit()
    created = (
        db.query(OnlineOrder)
        .options(selectinload(OnlineOrder.items))
        .filter(OnlineOrder.id == order.id)
        .one()
    )
    return OnlineOrderOut.model_validate(created)


@router.post(
    "/reservations",
    response_model=ReservationOut,
    status_code=status.HTTP_201_CREATED,
)
def create_reservation(payload: ReservationCreate, db: Session = Depends(get_db)):
    reservation = Reservation(
        name=payload.name,
        phone=payload.phone,
        reservation_date=payload.date,
        reservation_time=payload.time,
        guests=payload.guests,
        notes=payload.notes.strip(),
        booking_fee=100,
        status="new",
    )
    db.add(reservation)
    db.commit()
    db.refresh(reservation)
    return ReservationOut.model_validate(reservation)


@router.post(
    "/catering",
    response_model=CateringOut,
    status_code=status.HTTP_201_CREATED,
)
def create_catering_enquiry(payload: CateringCreate, db: Session = Depends(get_db)):
    enquiry = CateringEnquiry(
        name=payload.name,
        phone=payload.phone,
        event_type=payload.event_type,
        event_date=payload.date,
        guests=payload.guests,
        details=payload.details.strip(),
        agreed_menu_notes="",
        status="new",
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return CateringOut.model_validate(enquiry)
