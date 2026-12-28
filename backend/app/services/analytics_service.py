from collections import defaultdict
from datetime import date
from typing import Dict, List, Optional

from sqlalchemy.orm import Session

from app.repositories.order_repo import OrderRepository
from app.utils.datetime_utils import IST, ist_date_bounds_to_utc


def compute_sales_analytics(
    db: Session,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None,
    days: Optional[int] = None,
    service_type: Optional[str] = None,
) -> dict:
    start_dt, end_dt = ist_date_bounds_to_utc(from_date, to_date, days)
    repo = OrderRepository(db)

    online_orders = repo.filter_online_orders_for_analytics(start_dt, end_dt, service_type)
    counter_bills = repo.filter_counter_bills_for_analytics(start_dt, end_dt, service_type)

    online_revenue = sum(o.total_amount for o in online_orders)
    offline_revenue = sum(b.total_amount for b in counter_bills)
    total_revenue = online_revenue + offline_revenue
    total_orders = len(online_orders) + len(counter_bills)
    avg_order_value = round(total_revenue / total_orders, 2) if total_orders else 0.0

    by_type_map: Dict[str, dict] = defaultdict(lambda: {"revenue": 0, "count": 0})
    by_payment_map: Dict[str, dict] = defaultdict(lambda: {"revenue": 0, "count": 0})
    daily_map: Dict[str, dict] = defaultdict(
        lambda: {"revenue": 0, "online_revenue": 0, "offline_revenue": 0, "orders": 0}
    )
    dish_map: Dict[str, dict] = defaultdict(lambda: {"quantity": 0, "revenue": 0})

    for order in online_orders:
        day_key = order.created_at.astimezone(IST).date().isoformat()
        by_type_map[order.order_type]["revenue"] += order.total_amount
        by_type_map[order.order_type]["count"] += 1
        by_payment_map[order.payment_method]["revenue"] += order.total_amount
        by_payment_map[order.payment_method]["count"] += 1
        daily_map[day_key]["revenue"] += order.total_amount
        daily_map[day_key]["online_revenue"] += order.total_amount
        daily_map[day_key]["orders"] += 1
        for line in order.items:
            dish_map[line.item_name]["quantity"] += line.quantity
            dish_map[line.item_name]["revenue"] += line.line_total

    for bill in counter_bills:
        day_key = bill.created_at.astimezone(IST).date().isoformat()
        by_type_map[bill.order_type]["revenue"] += bill.total_amount
        by_type_map[bill.order_type]["count"] += 1
        by_payment_map[bill.payment_method]["revenue"] += bill.total_amount
        by_payment_map[bill.payment_method]["count"] += 1
        daily_map[day_key]["revenue"] += bill.total_amount
        daily_map[day_key]["offline_revenue"] += bill.total_amount
        daily_map[day_key]["orders"] += 1
        for line in bill.items:
            dish_map[line.item_name]["quantity"] += line.quantity
            dish_map[line.item_name]["revenue"] += line.line_total

    top_dishes = sorted(
        [{"name": name, **stats} for name, stats in dish_map.items()],
        key=lambda d: (-d["revenue"], -d["quantity"]),
    )[:10]

    return {
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "average_order_value": avg_order_value,
        "online_revenue": online_revenue,
        "online_orders": len(online_orders),
        "open_online_orders": sum(1 for o in online_orders if o.completed_at is None),
        "offline_revenue": offline_revenue,
        "offline_bills": len(counter_bills),
        "by_type": [
            {"label": label, "revenue": data["revenue"], "count": data["count"]}
            for label, data in sorted(by_type_map.items())
        ],
        "by_payment": [
            {"label": label, "revenue": data["revenue"], "count": data["count"]}
            for label, data in sorted(by_payment_map.items())
        ],
        "daily_series": [{"date": d, **stats} for d, stats in sorted(daily_map.items())],
        "top_dishes": top_dishes,
    }


def search_bills(db: Session, query: str) -> List[dict]:
    cleaned = query.strip()
    if not cleaned:
        return []
    repo = OrderRepository(db)
    online = repo.search_online_orders(cleaned)
    counter = repo.search_counter_bills(cleaned)

    results: List[dict] = []
    for o in online:
        results.append(
            {
                "source": "online",
                "id": o.id,
                "bill_reference": o.bill_reference,
                "customer_name": o.customer_name,
                "customer_phone": o.customer_phone,
                "order_type": o.order_type,
                "payment_method": o.payment_method,
                "payment_status": o.payment_status,
                "total_amount": o.total_amount,
                "created_at": o.created_at.isoformat(),
                "completed_at": o.completed_at.isoformat() if o.completed_at else None,
                "notes": o.notes,
                "items": [
                    {
                        "id": i.id,
                        "item_name": i.item_name,
                        "unit_price": i.unit_price,
                        "quantity": i.quantity,
                        "line_total": i.line_total,
                    }
                    for i in o.items
                ],
            }
        )
    for b in counter:
        results.append(
            {
                "source": "counter",
                "id": b.id,
                "bill_reference": b.bill_reference,
                "customer_name": b.customer_name,
                "customer_phone": b.customer_phone,
                "order_type": b.order_type,
                "payment_method": b.payment_method,
                "payment_status": "paid",
                "total_amount": b.total_amount,
                "created_at": b.created_at.isoformat(),
                "completed_at": b.created_at.isoformat(),
                "notes": b.notes,
                "items": [
                    {
                        "id": i.id,
                        "item_name": i.item_name,
                        "unit_price": i.unit_price,
                        "quantity": i.quantity,
                        "line_total": i.line_total,
                    }
                    for i in b.items
                ],
            }
        )

    results.sort(key=lambda r: r["created_at"], reverse=True)
    return results
