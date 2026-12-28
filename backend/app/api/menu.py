from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.database.session import get_db
from app.models.models import MenuCategory, MenuItem
from app.schemas.schemas import MenuCategoryOut, MenuItemOut

router = APIRouter(prefix="/menu", tags=["Menu"])


def serialize_item(item: MenuItem) -> MenuItemOut:
    return MenuItemOut(
        id=item.id,
        name=item.name,
        description=item.description,
        price=item.price,
        category=item.category_rel.name,
        category_slug=item.category_rel.slug,
        veg=item.is_veg,
        image_url=item.image_url,
        is_available=item.is_available,
        sort_order=item.sort_order,
    )


@router.get("/categories", response_model=List[MenuCategoryOut])
def list_categories(db: Session = Depends(get_db)):
    rows = (
        db.query(MenuCategory, func.count(MenuItem.id))
        .outerjoin(
            MenuItem,
            (MenuItem.category_id == MenuCategory.id) & (MenuItem.is_available.is_(True)),
        )
        .group_by(MenuCategory.id)
        .order_by(MenuCategory.sort_order.asc(), MenuCategory.id.asc())
        .all()
    )
    return [
        MenuCategoryOut(
            id=cat.id,
            slug=cat.slug,
            name=cat.name,
            image_url=cat.image_url,
            sort_order=cat.sort_order,
            item_count=int(count),
        )
        for cat, count in rows
    ]


@router.get("/items", response_model=List[MenuItemOut])
def list_menu_items(
    category: Optional[str] = Query(default=None, description="Category name or slug"),
    q: Optional[str] = Query(default=None, description="Search query"),
    veg: Optional[bool] = Query(default=None, description="Filter vegetarian items"),
    include_unavailable: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(MenuItem).options(joinedload(MenuItem.category_rel))

    if not include_unavailable:
        query = query.filter(MenuItem.is_available.is_(True))

    if category and category.lower() != "all":
        cat_clean = category.strip()
        query = query.join(MenuCategory).filter(
            (func.lower(MenuCategory.name) == cat_clean.lower())
            | (func.lower(MenuCategory.slug) == cat_clean.lower())
        )

    if veg is not None:
        query = query.filter(MenuItem.is_veg.is_(veg))

    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(
            (MenuItem.name.ilike(like)) | (MenuItem.description.ilike(like))
        )

    items = query.order_by(MenuItem.sort_order.asc(), MenuItem.name.asc()).all()
    return [serialize_item(item) for item in items]


@router.get("/items/{item_id}", response_model=MenuItemOut)
def get_menu_item(item_id: str, db: Session = Depends(get_db)):
    item = (
        db.query(MenuItem)
        .options(joinedload(MenuItem.category_rel))
        .filter(MenuItem.id == item_id)
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dish not found.",
        )
    return serialize_item(item)
