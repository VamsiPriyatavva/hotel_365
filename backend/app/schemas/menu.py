from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class MenuCategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    image_url: Optional[str] = None
    sort_order: int
    item_count: int = 0


class MenuItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    price: int
    category: str
    category_slug: str
    veg: bool
    image_url: Optional[str] = None
    is_available: bool
    sort_order: int


class MenuItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    category: str = Field(min_length=2, max_length=100)
    description: str = Field(default="", max_length=600)
    price: int = Field(ge=0, le=100000)
    veg: bool = True
    image_url: Optional[str] = Field(default=None, max_length=500)
    is_available: bool = True


class MenuItemUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=600)
    price: Optional[int] = Field(default=None, ge=0, le=100000)
    veg: Optional[bool] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    is_available: Optional[bool] = None
