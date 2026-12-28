"""Safe, idempotent importer for Supabase / Lovable Cloud CSV or JSON table exports.

Usage:
    python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export --dry-run
    python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export

Expected optional files inside --input-dir (CSV or JSON):
  - reservations.json / .csv
  - catering_enquiries.json / .csv
  - online_orders.json / .csv
  - counter_bills.json / .csv
  - menu_items.json / .csv

Never overwrites or deletes existing rows (skips duplicate primary keys).
"""
import argparse
import csv
import json
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database.session import SessionLocal
from app.models.models import (
    BillCounter,
    CateringEnquiry,
    CounterBill,
    MenuCategory,
    MenuItem,
    OnlineOrder,
    Reservation,
)


def load_rows(input_dir: Path, stem: str) -> list[dict[str, Any]]:
    json_path = input_dir / f"{stem}.json"
    if json_path.exists():
        data = json.loads(json_path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []

    csv_path = input_dir / f"{stem}.csv"
    if csv_path.exists():
        with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
            return list(csv.DictReader(f))
    return []


def parse_dt(value: Any) -> datetime:
    if not value:
        return datetime.now(timezone.utc)
    if isinstance(value, datetime):
        return value
    return datetime.fromisoformat(str(value).replace("Z", "+00:00"))


def parse_date(value: Any) -> date:
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value)[:10])


def main() -> None:
    parser = argparse.ArgumentParser(description="Import Supabase exports into PostgreSQL safely")
    parser.add_argument("--input-dir", required=True, help="Directory with exported JSON/CSV files")
    parser.add_argument("--dry-run", action="store_true", help="Validate without committing changes")
    args = parser.parse_args()

    input_dir = Path(args.input_dir)
    if not input_dir.is_dir():
        raise SystemExit(f"Input directory not found: {input_dir}")

    db = SessionLocal()
    summary: dict[str, int] = {}

    try:
        # 1. Reservations
        res_added = 0
        for row in load_rows(input_dir, "reservations"):
            rid = str(row.get("id", ""))
            if not rid or db.get(Reservation, rid):
                continue
            db.add(
                Reservation(
                    id=rid,
                    name=row.get("name", ""),
                    phone=row.get("phone", ""),
                    reservation_date=parse_date(row.get("date") or row.get("reservation_date")),
                    reservation_time=row.get("time") or row.get("reservation_time") or "19:00",
                    guests=int(row.get("guests") or 1),
                    notes=row.get("notes") or "",
                    booking_fee=int(row.get("booking_fee") or 100),
                    status=row.get("status") if row.get("status") in ("new", "confirmed", "declined") else "new",
                    created_at=parse_dt(row.get("created_at")),
                    updated_at=parse_dt(row.get("updated_at") or row.get("created_at")),
                )
            )
            res_added += 1
        summary["reservations_imported"] = res_added

        # 2. Catering enquiries
        cat_added = 0
        for row in load_rows(input_dir, "catering_enquiries"):
            cid = str(row.get("id", ""))
            if not cid or db.get(CateringEnquiry, cid):
                continue
            status_val = row.get("status") if row.get("status") in ("new", "menu_agreed", "rejected") else "new"
            db.add(
                CateringEnquiry(
                    id=cid,
                    name=row.get("name", ""),
                    phone=row.get("phone", ""),
                    event_type=row.get("event_type") or "Other",
                    event_date=parse_date(row.get("date") or row.get("event_date")),
                    guests=int(row.get("guests") or 10),
                    details=row.get("details") or "",
                    agreed_menu_notes=row.get("agreed_menu_notes") or "",
                    status=status_val,
                    created_at=parse_dt(row.get("created_at")),
                    updated_at=parse_dt(row.get("updated_at") or row.get("created_at")),
                )
            )
            cat_added += 1
        summary["catering_enquiries_imported"] = cat_added

        # 3. Menu item overrides (only insert missing IDs — never overwrite live edits)
        menu_added = 0
        for row in load_rows(input_dir, "menu_items"):
            mid = str(row.get("id", ""))
            if not mid or db.get(MenuItem, mid):
                continue
            cat_name = row.get("category") or ""
            cat = db.query(MenuCategory).filter(MenuCategory.name == cat_name).first()
            if not cat:
                continue
            db.add(
                MenuItem(
                    id=mid,
                    category_id=cat.id,
                    name=row.get("name", mid),
                    description=row.get("description") or "",
                    price=int(row.get("price") or 0),
                    is_veg=str(row.get("veg", row.get("is_veg", True))).lower() in ("true", "1", "yes"),
                    image_url=row.get("image_url") or cat.image_url,
                    is_available=True,
                )
            )
            menu_added += 1
        summary["menu_items_imported"] = menu_added

        # 4. Sync bill counters safely above any imported sequences
        max_onl = max([int(r.get("bill_seq") or 0) for r in load_rows(input_dir, "online_orders")], default=0)
        max_off = max([int(r.get("bill_seq") or 0) for r in load_rows(input_dir, "counter_bills")], default=0)
        for series, max_val in (("ONL", max_onl), ("OFF", max_off)):
            ctr = db.get(BillCounter, series)
            if ctr and max_val > ctr.last_value:
                ctr.last_value = max_val

        # Verify tables exist (sanity check for empty/wrong schema)
        summary["existing_online_orders"] = db.query(OnlineOrder).count()
        summary["existing_counter_bills"] = db.query(CounterBill).count()

        if args.dry_run:
            db.rollback()
            print(f"[DRY RUN] No changes committed. Summary: {summary}")
        else:
            db.commit()
            print(f"Import committed safely. Summary: {summary}")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
