from datetime import datetime
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order import (
    BillCounter,
    CounterBill,
    CounterBillItem,
    OnlineOrder,
    OnlineOrderItem,
)


class OrderRepository:
    def __init__(self, db: Session):
        self.db = db

    def next_sequence_value(self, series: str) -> int:
        stmt = select(BillCounter).where(BillCounter.series == series)
        if self.db.bind and self.db.bind.dialect.name == "postgresql":
            stmt = stmt.with_for_update()

        counter = self.db.execute(stmt).scalar_one_or_none()
        if counter is None:
            counter = BillCounter(series=series, last_value=1)
            self.db.add(counter)
            self.db.flush()
        else:
            counter.last_value += 1
            self.db.flush()
        return int(counter.last_value)

    def ensure_counter(self, series: str) -> None:
        if self.db.get(BillCounter, series) is None:
            self.db.add(BillCounter(series=series, last_value=0))

    # Online orders
    def add_online_order(self, order: OnlineOrder, lines: List[dict]) -> OnlineOrder:
        self.db.add(order)
        self.db.flush()
        for line in lines:
            self.db.add(OnlineOrderItem(order_id=order.id, **line))
        return order

    def replace_online_order_items(self, order_id: str, lines: List[dict]) -> None:
        self.db.query(OnlineOrderItem).filter(OnlineOrderItem.order_id == order_id).delete()
        for line in lines:
            self.db.add(OnlineOrderItem(order_id=order_id, **line))

    def get_online_order_by_id(self, order_id: str) -> Optional[OnlineOrder]:
        return (
            self.db.query(OnlineOrder)
            .options(selectinload(OnlineOrder.items))
            .filter(OnlineOrder.id == order_id)
            .first()
        )

    def list_online_orders(
        self,
        order_status: Optional[str] = "all",
        q: Optional[str] = None,
        limit: int = 200,
    ) -> List[OnlineOrder]:
        query = self.db.query(OnlineOrder).options(selectinload(OnlineOrder.items))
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
        return query.order_by(OnlineOrder.created_at.desc()).limit(limit).all()

    def filter_online_orders_for_analytics(
        self,
        start_dt: Optional[datetime],
        end_dt: Optional[datetime],
        service_type: Optional[str],
    ) -> List[OnlineOrder]:
        query = self.db.query(OnlineOrder).options(selectinload(OnlineOrder.items))
        if start_dt:
            query = query.filter(OnlineOrder.created_at >= start_dt)
        if end_dt:
            query = query.filter(OnlineOrder.created_at < end_dt)
        if service_type in ("dine_in", "takeaway"):
            query = query.filter(OnlineOrder.order_type == service_type)
        return query.all()

    def search_online_orders(self, q: str, limit: int = 20) -> List[OnlineOrder]:
        like = f"%{q.strip()}%"
        return (
            self.db.query(OnlineOrder)
            .options(selectinload(OnlineOrder.items))
            .filter(
                (OnlineOrder.bill_reference.ilike(like))
                | (OnlineOrder.customer_name.ilike(like))
                | (OnlineOrder.customer_phone.ilike(like))
            )
            .order_by(OnlineOrder.created_at.desc())
            .limit(limit)
            .all()
        )

    # Counter bills
    def add_counter_bill(self, bill: CounterBill, lines: List[dict]) -> CounterBill:
        self.db.add(bill)
        self.db.flush()
        for line in lines:
            self.db.add(CounterBillItem(bill_id=bill.id, **line))
        return bill

    def get_counter_bill_by_id(self, bill_id: str) -> Optional[CounterBill]:
        return (
            self.db.query(CounterBill)
            .options(selectinload(CounterBill.items))
            .filter(CounterBill.id == bill_id, CounterBill.deleted_at.is_(None))
            .first()
        )

    def list_counter_bills(self, q: Optional[str] = None, limit: int = 200) -> List[CounterBill]:
        query = (
            self.db.query(CounterBill)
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
        return query.order_by(CounterBill.created_at.desc()).limit(limit).all()

    def filter_counter_bills_for_analytics(
        self,
        start_dt: Optional[datetime],
        end_dt: Optional[datetime],
        service_type: Optional[str],
    ) -> List[CounterBill]:
        query = (
            self.db.query(CounterBill)
            .options(selectinload(CounterBill.items))
            .filter(CounterBill.deleted_at.is_(None))
        )
        if start_dt:
            query = query.filter(CounterBill.created_at >= start_dt)
        if end_dt:
            query = query.filter(CounterBill.created_at < end_dt)
        if service_type in ("dine_in", "takeaway"):
            query = query.filter(CounterBill.order_type == service_type)
        return query.all()

    def search_counter_bills(self, q: str, limit: int = 20) -> List[CounterBill]:
        like = f"%{q.strip()}%"
        return (
            self.db.query(CounterBill)
            .options(selectinload(CounterBill.items))
            .filter(
                CounterBill.deleted_at.is_(None),
                (
                    (CounterBill.bill_reference.ilike(like))
                    | (CounterBill.customer_name.ilike(like))
                    | (CounterBill.customer_phone.ilike(like))
                ),
            )
            .order_by(CounterBill.created_at.desc())
            .limit(limit)
            .all()
        )
