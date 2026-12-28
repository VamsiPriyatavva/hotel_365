from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.booking import CateringEnquiry, Reservation
from app.repositories.audit_repo import AuditRepository
from app.repositories.booking_repo import BookingRepository
from app.schemas.booking import (
    CateringCreate,
    CateringStatusUpdate,
    ReservationCreate,
    ReservationStatusUpdate,
)


def create_reservation(db: Session, payload: ReservationCreate) -> Reservation:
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
    return reservation


def update_reservation_status(
    db: Session,
    reservation_id: str,
    payload: ReservationStatusUpdate,
    actor_id: str,
) -> Reservation:
    row = BookingRepository(db).get_reservation(reservation_id)
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Reservation not found."
        )
    row.status = payload.status
    row.updated_by = actor_id
    AuditRepository(db).record(
        actor_id, "reservation.status", "reservation", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return row


def create_catering_enquiry(db: Session, payload: CateringCreate) -> CateringEnquiry:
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
    return enquiry


def update_catering_status(
    db: Session,
    enquiry_id: str,
    payload: CateringStatusUpdate,
    actor_id: str,
) -> CateringEnquiry:
    row = BookingRepository(db).get_catering(enquiry_id)
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Catering enquiry not found."
        )
    row.status = payload.status
    if payload.agreed_menu_notes is not None:
        row.agreed_menu_notes = payload.agreed_menu_notes.strip()
    row.updated_by = actor_id
    AuditRepository(db).record(
        actor_id, "catering.status", "catering_enquiry", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return row
