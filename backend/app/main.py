import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.v1.router import api_v1_router
from app.core.config import settings
from app.core.errors import register_exception_handlers

logger = logging.getLogger("sneha.api")


def create_app() -> FastAPI:
    if settings.is_production and "insecure" in settings.JWT_SECRET_KEY.lower():
        logger.warning(
            "SECURITY WARNING: JWT_SECRET_KEY is using a development default in production. "
            "Set a strong random secret in .env."
        )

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

    app.mount("/uploads", StaticFiles(directory=str(settings.upload_path)), name="uploads")

    api_prefix = settings.API_PREFIX.rstrip("/")
    app.include_router(api_v1_router, prefix=api_prefix)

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
