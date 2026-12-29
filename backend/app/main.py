from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.api.routes.health import router as health_router
from app.api.routes.contracts import router as contracts_router
from app.api.routes.auth import router as auth_router
from app.api.routes.availability import router as availability_router
from app.api.routes.bookings import router as bookings_router
from app.api.routes.companions import router as companions_router
from app.api.routes.profiles import router as profiles_router
from app.config import settings


def create_app() -> FastAPI:
    app = FastAPI(
        title="TimeMate Backend",
        description=(
            "Shared FastAPI foundation for the TimeMate customer and companion "
            "modules. This phase provides database, schema and contract foundations."
        ),
        version="0.1.0",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        if request.url.path.startswith(settings.api_v1_prefix):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    app.include_router(health_router)
    app.include_router(
        health_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        contracts_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        bookings_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        auth_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        profiles_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        companions_router,
        prefix=settings.api_v1_prefix,
    )
    app.include_router(
        availability_router,
        prefix=settings.api_v1_prefix,
    )
    return app


app = create_app()
