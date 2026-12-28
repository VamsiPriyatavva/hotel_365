from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.schemas.menu import MenuItemCreate, MenuItemOut, MenuItemUpdate
from app.services.menu_service import (
    archive_menu_item,
    create_menu_item,
    save_dish_photo,
    update_menu_item,
)

router = APIRouter()


@router.post("/menu/items", response_model=MenuItemOut, status_code=status.HTTP_201_CREATED)
def add_menu_item(
    payload: MenuItemCreate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    return create_menu_item(db, payload, actor.id)


@router.patch("/menu/items/{item_id}", response_model=MenuItemOut)
def patch_menu_item(
    item_id: str,
    payload: MenuItemUpdate,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
):
    return update_menu_item(db, item_id, payload, actor.id)


@router.delete("/menu/items/{item_id}")
def remove_menu_item(
    item_id: str,
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    archived_id = archive_menu_item(db, item_id, actor.id)
    return {"archived": True, "id": archived_id}


@router.post("/uploads/dish-photo")
async def upload_dish_photo(
    file: UploadFile = File(...),
    actor: User = Depends(require_owner),
    db: Session = Depends(get_db),
) -> dict:
    content = await file.read()
    return save_dish_photo(db, content, actor.id)
