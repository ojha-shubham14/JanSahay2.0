from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import settings
from app.core.db import get_db
from app.core.errors import (
    ApiError,
    api_error_handler,
    database_error_handler,
    validation_error_handler,
)
from app.core.hardening import (
    FixedWindowRateLimiter,
    PayloadSizeLimitMiddleware,
    RateLimitMiddleware,
    UnhandledErrorMiddleware,
)
from app.routers import (
    banks,
    categories,
    category_groups,
    match,
    programs,
    questions,
)

PROTECTED_POST_PATHS = frozenset({"/api/v1/match", "/api/v1/banks/nearby"})
rate_limiter = FixedWindowRateLimiter()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    rate_limiter.reset()
    yield


app = FastAPI(title="JanSahay API", lifespan=lifespan)

app.add_exception_handler(ApiError, api_error_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)
app.add_exception_handler(SQLAlchemyError, database_error_handler)
app.include_router(banks.router, prefix="/api/v1")
app.include_router(categories.router, prefix="/api/v1")
app.include_router(category_groups.router, prefix="/api/v1")
app.include_router(match.router, prefix="/api/v1")
app.include_router(programs.router, prefix="/api/v1")
app.include_router(questions.router, prefix="/api/v1")

# Added inner-to-outer: CORS is added last so its headers also cover 413/429/5xx.
app.add_middleware(UnhandledErrorMiddleware)
app.add_middleware(
    RateLimitMiddleware,
    limiter=rate_limiter,
    route_limits={
        "/api/v1/match": settings.MATCH_RATE_LIMIT_REQUESTS,
        "/api/v1/banks/nearby": settings.BANK_RATE_LIMIT_REQUESTS,
    },
    window_seconds=float(settings.RATE_LIMIT_WINDOW_SECONDS),
)
app.add_middleware(
    PayloadSizeLimitMiddleware,
    max_bytes=settings.MAX_REQUEST_BODY_BYTES,
    paths=PROTECTED_POST_PATHS,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/api/v1/health")
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Readiness check: confirms the database answers a trivial query."""
    db.execute(text("SELECT 1"))
    return {"status": "ok"}
