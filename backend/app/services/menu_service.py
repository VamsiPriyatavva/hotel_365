from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.menu import MenuItem
from app.repositories.audit_repo import AuditRepository
from app.repositories.menu_repo import MenuRepository
from app.schemas.menu import MenuItemCreate, MenuItemOut, MenuItemUpdate
from app.utils.files import detect_image_extension, save_uploaded_image
from app.utils.slugs import slugify


def serialize_menu_item(item: MenuItem) -> MenuItemOut:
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


def create_menu_item(db: Session, payload: MenuItemCreate, actor_id: str) -> MenuItemOut:
    repo = MenuRepository(db)
    cat = repo.get_category_by_name_or_slug(payload.category)
    if not cat:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please choose a valid menu section.",
        )

    base_id = slugify(payload.name)
    item_id = base_id
    suffix = 2
    while repo.get_item_by_id(item_id, with_category=False) is not None:
        item_id = f"{base_id}-{suffix}"
        suffix += 1

    item = MenuItem(
        id=item_id,
        category_id=cat.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        price=payload.price,
        is_veg=payload.veg,
        image_url=payload.image_url or cat.image_url,
        is_available=payload.is_available,
        sort_order=repo.max_sort_order() + 1,
    )
    repo.add_item(item)
    AuditRepository(db).record(actor_id, "menu_item.create", "menu_item", item.id, {"name": item.name})
    db.commit()

    created = repo.get_item_by_id(item.id, with_category=True)
    return serialize_menu_item(created)  # type: ignore[arg-type]


def update_menu_item(
    db: Session, item_id: str, payload: MenuItemUpdate, actor_id: str
) -> MenuItemOut:
    repo = MenuRepository(db)
    item = repo.get_item_by_id(item_id, with_category=True)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found.")

    if payload.category is not None:
        cat = repo.get_category_by_name_or_slug(payload.category)
        if not cat:
            raise HTTPException(status_code=400, detail="Please choose a valid menu section.")
        item.category_id = cat.id

    if payload.name is not None:
        item.name = payload.name.strip()
    if payload.description is not None:
        item.description = payload.description.strip()
    if payload.price is not None:
        item.price = payload.price
    if payload.veg is not None:
        item.is_veg = payload.veg
    if payload.image_url is not None:
        item.image_url = payload.image_url
    if payload.is_available is not None:
        item.is_available = payload.is_available

    AuditRepository(db).record(actor_id, "menu_item.update", "menu_item", item.id, {"price": item.price})
    db.commit()

    updated = repo.get_item_by_id(item.id, with_category=True)
    return serialize_menu_item(updated)  # type: ignore[arg-type]


def archive_menu_item(db: Session, item_id: str, actor_id: str) -> str:
    repo = MenuRepository(db)
    item = repo.get_item_by_id(item_id, with_category=False)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found.")
    item.is_available = False
    AuditRepository(db).record(actor_id, "menu_item.archive", "menu_item", item.id)
    db.commit()
    return item.id


def save_dish_photo(db: Session, content: bytes, actor_id: str) -> dict:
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
    AuditRepository(db).record(actor_id, "upload.dish_photo", "upload", filename)
    db.commit()
    return {"url": f"/uploads/{filename}", "filename": filename, "size": len(content)}
