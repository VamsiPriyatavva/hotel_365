import json
import logging
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password
from app.models.menu import MenuCategory, MenuItem
from app.models.user import User
from app.repositories.menu_repo import MenuRepository
from app.repositories.order_repo import OrderRepository
from app.repositories.user_repo import UserRepository

logger = logging.getLogger("sneha.seed")

SEED_FILE = Path(__file__).resolve().parent.parent / "database" / "seed_data.json"


def seed_menu_data(db: Session) -> dict:
    """Idempotently seed 17 categories, 160 menu items, bill counters, and optional env owner."""
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    order_repo = OrderRepository(db)
    menu_repo = MenuRepository(db)
    user_repo = UserRepository(db)

    for series in ("ONL", "OFF"):
        order_repo.ensure_counter(series)
    db.flush()

    created_cats = 0
    cat_by_slug: dict[str, MenuCategory] = {}
    for cat in data["categories"]:
        existing = menu_repo.get_category_by_name_or_slug(cat["slug"])
        if existing:
            cat_by_slug[cat["slug"]] = existing
        else:
            obj = menu_repo.add_category(
                MenuCategory(
                    slug=cat["slug"],
                    name=cat["name"],
                    image_url=cat.get("image_url"),
                    sort_order=cat.get("sort_order", 0),
                )
            )
            cat_by_slug[cat["slug"]] = obj
            created_cats += 1

    created_items = 0
    for item in data["items"]:
        if menu_repo.get_item_by_id(item["id"], with_category=False):
            continue
        cat_obj = cat_by_slug.get(item["category_slug"])
        if not cat_obj:
            continue
        menu_repo.add_item(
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

    owner_created = False
    owner_email = settings.INITIAL_OWNER_EMAIL.strip().lower()
    owner_password = settings.INITIAL_OWNER_PASSWORD
    if owner_email and owner_password and not user_repo.get_by_email(owner_email):
        user_repo.add(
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
