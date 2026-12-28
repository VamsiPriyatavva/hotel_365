from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import require_owner
from app.database.session import get_db
from app.models.user import User
from app.repositories.audit_repo import AuditRepository
from app.schemas.menu import MenuItemCreate, MenuItemOut, MenuItemUpdate
from app.services.menu_service import archive_menu_item, create_menu_item, update_menu_item
from app.utils.files import detect_image_extension, save_uploaded_image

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
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400, detail=f"Image must be smaller than {settings.MAX_UPLOAD_MB} MB."
        )

    ext = detect_image_extension(content)
    if ext is None:
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, or WebP images are allowed.")

    filename = save_uploaded_image(settings.upload_path, content, ext)
    AuditRepository(db).record(actor.id, "upload.dish_photo", "upload", filename)
    db.commit()
    return {"url": f"/uploads/{filename}", "filename": filename, "size": len(content)}
