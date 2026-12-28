from fastapi import APIRouter

from app.api.v1 import auth, health, menu, public
from app.api.v1.admin.router import admin_router

api_v1_router = APIRouter()
api_v1_router.include_router(health.router)
api_v1_router.include_router(auth.router)
api_v1_router.include_router(menu.router)
api_v1_router.include_router(public.router)
api_v1_router.include_router(admin_router)
