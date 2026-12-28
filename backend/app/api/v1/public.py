from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.booking import (
    CateringCreate,
    CateringOut,
    ReservationCreate,
    ReservationOut,
)
from app.schemas.order import OnlineOrderCreate, OnlineOrderOut
from app.services.billing_service import create_online_order
from app.services.booking_service import create_catering_enquiry, create_reservation

router = APIRouter(tags=["Public Enquiries & Orders"])


@router.post("/orders", response_model=OnlineOrderOut, status_code=status.HTTP_201_CREATED)
def submit_online_order(payload: OnlineOrderCreate, db: Session = Depends(get_db)):
    order = create_online_order(db, payload)
    return OnlineOrderOut.model_validate(order)


@router.post("/reservations", response_model=ReservationOut, status_code=status.HTTP_201_CREATED)
def submit_reservation(payload: ReservationCreate, db: Session = Depends(get_db)):
    reservation = create_reservation(db, payload)
    return ReservationOut.model_validate(reservation)


@router.post("/catering", response_model=CateringOut, status_code=status.HTTP_201_CREATED)
def submit_catering_enquiry(payload: CateringCreate, db: Session = Depends(get_db)):
    enquiry = create_catering_enquiry(db, payload)
    return CateringOut.model_validate(enquiry)
