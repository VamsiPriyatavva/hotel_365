from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import admin, auth, health, menu, public
from app.core.config import settings
from app.core.errors import register_exception_handlers


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "Production REST API for Sneha Family Restaurant (Singarayakonda, Andhra Pradesh) — "
            "serving menu catalog, online orders, table reservations, catering enquiries, "
            "counter billing, sales analytics, and owner RBAC."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    register_exception_handlers(app)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    # Mount self-hosted uploaded dish photos
    app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

    api_prefix = settings.API_PREFIX.rstrip("/")
    app.include_router(health.router, prefix=api_prefix)
    app.include_router(auth.router, prefix=api_prefix)
    app.include_router(menu.router, prefix=api_prefix)
    app.include_router(public.router, prefix=api_prefix)
    app.include_router(admin.router, prefix=api_prefix)

    @app.get("/", tags=["Root"])
    def root() -> dict:
        return {
            "service": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "docs": "/docs",
            "health": f"{api_prefix}/health",
        }

    return app


app = create_app()
