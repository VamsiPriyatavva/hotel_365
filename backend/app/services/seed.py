import json
import logging
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.models import BillCounter, MenuCategory, MenuItem, User

logger = logging.getLogger("sneha.seed")

SEED_FILE = Path(__file__).resolve().parent.parent / "database" / "seed_data.json"


def seed_menu_data(db: Session) -> dict:
    """Idempotently seed 17 categories, 160 menu items, and bill counters."""
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))

    # Seed bill counters safely (never reset existing values)
    for series in ("ONL", "OFF"):
        if db.get(BillCounter, series) is None:
            db.add(BillCounter(series=series, last_value=0))
    db.flush()

    created_cats = 0
    cat_by_slug: dict[str, MenuCategory] = {}
    for cat in data["categories"]:
        existing = db.query(MenuCategory).filter(MenuCategory.slug == cat["slug"]).first()
        if existing:
            cat_by_slug[cat["slug"]] = existing
        else:
            obj = MenuCategory(
                slug=cat["slug"],
                name=cat["name"],
                image_url=cat.get("image_url"),
                sort_order=cat.get("sort_order", 0),
            )
            db.add(obj)
            db.flush()
            cat_by_slug[cat["slug"]] = obj
            created_cats += 1

    created_items = 0
    for item in data["items"]:
        existing_item = db.get(MenuItem, item["id"])
        if existing_item:
            continue
        cat_obj = cat_by_slug.get(item["category_slug"])
        if not cat_obj:
            continue
        db.add(
            MenuItem(
                id=item["id"],
                category_id=cat_obj.id,
                name=item["name"],
                description=item.get("description", ""),
                price=int(item["price"]),
                is_veg=bool(item.get("is_veg", True)),
                image_url=item.get("image_url"),
                is_available=True,
                sort_order=item.get("sort_order", 0),
            )
        )
        created_items += 1

    # Optionally seed initial owner ONLY from environment variables (never hardcoded!)
    owner_created = False
    owner_email = settings.INITIAL_OWNER_EMAIL.strip().lower()
    owner_password = settings.INITIAL_OWNER_PASSWORD
    if owner_email and owner_password:
        existing_user = db.query(User).filter(User.email == owner_email).first()
        if not existing_user:
            db.add(
                User(
                    email=owner_email,
                    password_hash=hash_password(owner_password),
                    full_name=settings.INITIAL_OWNER_NAME or "Restaurant Owner",
                    role="owner",
                    is_active=True,
                )
            )
            owner_created = True
            logger.info("Seeded initial owner account for %s", owner_email)

    db.commit()
    return {
        "categories_created": created_cats,
        "items_created": created_items,
        "owner_created": owner_created,
    }
