from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.booking import CateringEnquiry, Reservation
from app.repositories.booking_repo import BookingRepository
from app.schemas.booking import (
    CateringCreate,
    CateringOut,
    ReservationCreate,
    ReservationOut,
)
from app.schemas.order import OnlineOrderCreate, OnlineOrderOut
from app.services.billing_service import create_online_order

router = APIRouter(tags=["Public Enquiries & Orders"])


@router.post("/orders", response_model=OnlineOrderOut, status_code=status.HTTP_201_CREATED)
def submit_online_order(payload: OnlineOrderCreate, db: Session = Depends(get_db)):
    order = create_online_order(db, payload)
    return OnlineOrderOut.model_validate(order)


@router.post("/reservations", response_model=ReservationOut, status_code=status.HTTP_201_CREATED)
def submit_reservation(payload: ReservationCreate, db: Session = Depends(get_db)):
    repo = BookingRepository(db)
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
    repo.add_reservation(reservation)
    db.commit()
    db.refresh(reservation)
    return ReservationOut.model_validate(reservation)


@router.post("/catering", response_model=CateringOut, status_code=status.HTTP_201_CREATED)
def submit_catering_enquiry(payload: CateringCreate, db: Session = Depends(get_db)):
    repo = BookingRepository(db)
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
    repo.add_catering(enquiry)
    db.commit()
    db.refresh(enquiry)
    return CateringOut.model_validate(enquiry)
