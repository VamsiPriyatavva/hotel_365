from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services.analytics_service import compute_sales_analytics, search_bills

router = APIRouter()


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
