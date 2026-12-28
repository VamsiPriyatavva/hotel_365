"""Idempotent menu & optional initial owner seeding script.

Run from backend/: python scripts/seed_menu.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.database.session import SessionLocal
from app.services.seed_service import seed_menu_data


def main() -> None:
    db = SessionLocal()
    try:
        result = seed_menu_data(db)
        print(f"Seed complete: {result}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
