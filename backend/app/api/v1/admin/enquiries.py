from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.repositories.audit_repo import AuditRepository
from app.repositories.booking_repo import BookingRepository
from app.schemas.booking import (
    CateringOut,
    CateringStatusUpdate,
    ReservationOut,
    ReservationStatusUpdate,
)

router = APIRouter()


@router.get("/reservations", response_model=List[ReservationOut])
def list_reservations(
    res_status: Optional[str] = Query(default="all", alias="status"),
    db: Session = Depends(get_db),
):
    return [
        ReservationOut.model_validate(r)
        for r in BookingRepository(db).list_reservations(res_status)
    ]


@router.patch("/reservations/{reservation_id}", response_model=ReservationOut)
def update_reservation_status(
    reservation_id: str,
    payload: ReservationStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    row = BookingRepository(db).get_reservation(reservation_id)
    if not row:
        raise HTTPException(status_code=404, detail="Reservation not found.")
    row.status = payload.status
    row.updated_by = actor.id
    AuditRepository(db).record(
        actor.id, "reservation.status", "reservation", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return ReservationOut.model_validate(row)


@router.get("/catering", response_model=List[CateringOut])
def list_catering(
    cat_status: Optional[str] = Query(default="all", alias="status"),
    db: Session = Depends(get_db),
):
    return [
        CateringOut.model_validate(r) for r in BookingRepository(db).list_catering(cat_status)
    ]


@router.patch("/catering/{enquiry_id}", response_model=CateringOut)
def update_catering_status(
    enquiry_id: str,
    payload: CateringStatusUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    row = BookingRepository(db).get_catering(enquiry_id)
    if not row:
        raise HTTPException(status_code=404, detail="Catering enquiry not found.")
    row.status = payload.status
    if payload.agreed_menu_notes is not None:
        row.agreed_menu_notes = payload.agreed_menu_notes.strip()
    row.updated_by = actor.id
    AuditRepository(db).record(
        actor.id, "catering.status", "catering_enquiry", row.id, {"status": payload.status}
    )
    db.commit()
    db.refresh(row)
    return CateringOut.model_validate(row)
