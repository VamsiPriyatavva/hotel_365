from fastapi import APIRouter, Depends

from app.api.v1.admin import analytics, bills, enquiries, menu, orders, owners
from app.core.deps import require_owner

admin_router = APIRouter(
    prefix="/admin",
    tags=["Admin (Owner RBAC)"],
    dependencies=[Depends(require_owner)],
)

admin_router.include_router(analytics.router)
admin_router.include_router(orders.router)
admin_router.include_router(bills.router)
admin_router.include_router(menu.router)
admin_router.include_router(enquiries.router)
admin_router.include_router(owners.router)
