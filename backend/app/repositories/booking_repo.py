from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.booking import CateringEnquiry, Reservation


class BookingRepository:
    def __init__(self, db: Session):
        self.db = db

    def add_reservation(self, reservation: Reservation) -> Reservation:
        self.db.add(reservation)
        return reservation

    def get_reservation(self, reservation_id: str) -> Optional[Reservation]:
        return self.db.get(Reservation, reservation_id)

    def list_reservations(self, status_filter: Optional[str] = "all") -> List[Reservation]:
        query = self.db.query(Reservation)
        if status_filter in ("new", "confirmed", "declined"):
            query = query.filter(Reservation.status == status_filter)
        return query.order_by(
            Reservation.reservation_date.desc(), Reservation.created_at.desc()
        ).all()

    def add_catering(self, enquiry: CateringEnquiry) -> CateringEnquiry:
        self.db.add(enquiry)
        return enquiry

    def get_catering(self, enquiry_id: str) -> Optional[CateringEnquiry]:
        return self.db.get(CateringEnquiry, enquiry_id)

    def list_catering(self, status_filter: Optional[str] = "all") -> List[CateringEnquiry]:
        query = self.db.query(CateringEnquiry)
        if status_filter in ("new", "menu_agreed", "rejected"):
            query = query.filter(CateringEnquiry.status == status_filter)
        return query.order_by(
            CateringEnquiry.event_date.desc(), CateringEnquiry.created_at.desc()
        ).all()
