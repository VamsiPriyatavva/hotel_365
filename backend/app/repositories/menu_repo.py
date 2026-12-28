from typing import List, Optional, Tuple

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.menu import MenuCategory, MenuItem


class MenuRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_categories_with_counts(self) -> List[Tuple[MenuCategory, int]]:
        rows = (
            self.db.query(MenuCategory, func.count(MenuItem.id))
            .outerjoin(
                MenuItem,
                (MenuItem.category_id == MenuCategory.id) & (MenuItem.is_available.is_(True)),
            )
            .group_by(MenuCategory.id)
            .order_by(MenuCategory.sort_order.asc(), MenuCategory.id.asc())
            .all()
        )
        return [(cat, int(count)) for cat, count in rows]

    def get_category_by_name_or_slug(self, identifier: str) -> Optional[MenuCategory]:
        clean = identifier.strip().lower()
        return (
            self.db.query(MenuCategory)
            .filter(
                (func.lower(MenuCategory.name) == clean)
                | (func.lower(MenuCategory.slug) == clean)
            )
            .first()
        )

    def add_category(self, category: MenuCategory) -> MenuCategory:
        self.db.add(category)
        self.db.flush()
        return category

    def list_items(
        self,
        category: Optional[str] = None,
        q: Optional[str] = None,
        veg: Optional[bool] = None,
        include_unavailable: bool = False,
    ) -> List[MenuItem]:
        query = self.db.query(MenuItem).options(joinedload(MenuItem.category_rel))

        if not include_unavailable:
            query = query.filter(MenuItem.is_available.is_(True))

        if category and category.lower() != "all":
            cat_clean = category.strip().lower()
            query = query.join(MenuCategory).filter(
                (func.lower(MenuCategory.name) == cat_clean)
                | (func.lower(MenuCategory.slug) == cat_clean)
            )

        if veg is not None:
            query = query.filter(MenuItem.is_veg.is_(veg))

        if q and q.strip():
            like = f"%{q.strip()}%"
            query = query.filter(
                (MenuItem.name.ilike(like)) | (MenuItem.description.ilike(like))
            )

        return query.order_by(MenuItem.sort_order.asc(), MenuItem.name.asc()).all()

    def get_item_by_id(self, item_id: str, with_category: bool = True) -> Optional[MenuItem]:
        if not with_category:
            return self.db.get(MenuItem, item_id)
        return (
            self.db.query(MenuItem)
            .options(joinedload(MenuItem.category_rel))
            .filter(MenuItem.id == item_id)
            .first()
        )

    def get_available_items_by_ids(self, ids: List[str]) -> List[MenuItem]:
        return (
            self.db.query(MenuItem)
            .filter(MenuItem.id.in_(ids), MenuItem.is_available.is_(True))
            .all()
        )

    def max_sort_order(self) -> int:
        return int(self.db.query(func.max(MenuItem.sort_order)).scalar() or 0)

    def add_item(self, item: MenuItem) -> MenuItem:
        self.db.add(item)
        return item
