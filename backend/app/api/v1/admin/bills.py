from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.repositories.order_repo import OrderRepository
from app.schemas.order import CounterBillCreate, CounterBillOut
from app.services.billing_service import create_counter_bill, soft_delete_counter_bill

router = APIRouter(prefix="/counter-bills")


@router.get("", response_model=List[CounterBillOut])
def list_counter_bills(q: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    bills = OrderRepository(db).list_counter_bills(q=q)
    return [CounterBillOut.model_validate(b) for b in bills]


@router.post("", response_model=CounterBillOut, status_code=status.HTTP_201_CREATED)
def add_counter_bill(
    payload: CounterBillCreate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    bill = create_counter_bill(db, payload, actor.id)
    return CounterBillOut.model_validate(bill)


@router.get("/{bill_id}", response_model=CounterBillOut)
def get_counter_bill(bill_id: str, db: Session = Depends(get_db)):
    bill = OrderRepository(db).get_counter_bill_by_id(bill_id)
    if not bill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bill not found.")
    return CounterBillOut.model_validate(bill)


@router.delete("/{bill_id}")
def delete_counter_bill(
    bill_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    bill_reference = soft_delete_counter_bill(db, bill_id, actor.id)
    return {"deleted": True, "bill_reference": bill_reference}
