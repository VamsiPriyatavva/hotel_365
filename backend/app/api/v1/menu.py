from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.repositories.menu_repo import MenuRepository
from app.schemas.menu import MenuCategoryOut, MenuItemOut
from app.services.menu_service import serialize_menu_item

router = APIRouter(prefix="/menu", tags=["Menu"])


@router.get("/categories", response_model=List[MenuCategoryOut])
def list_categories(db: Session = Depends(get_db)):
    rows = MenuRepository(db).list_categories_with_counts()
    return [
        MenuCategoryOut(
            id=cat.id,
            slug=cat.slug,
            name=cat.name,
            image_url=cat.image_url,
            sort_order=cat.sort_order,
            item_count=count,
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
    items = MenuRepository(db).list_items(
        category=category, q=q, veg=veg, include_unavailable=include_unavailable
    )
    return [serialize_menu_item(item) for item in items]


@router.get("/items/{item_id}", response_model=MenuItemOut)
def get_menu_item(item_id: str, db: Session = Depends(get_db)):
    item = MenuRepository(db).get_item_by_id(item_id, with_category=True)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found.")
    return serialize_menu_item(item)
