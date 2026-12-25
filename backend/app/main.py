from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.core.errors import (
    ApiError,
    api_error_handler,
    validation_error_handler,
)
from app.routers import (
    banks,
    categories,
    category_groups,
    match,
    programs,
    questions,
)

app = FastAPI(title="JanSahay API")

app.add_exception_handler(ApiError, api_error_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)
app.include_router(banks.router, prefix="/api/v1")
app.include_router(categories.router, prefix="/api/v1")
app.include_router(category_groups.router, prefix="/api/v1")
app.include_router(match.router, prefix="/api/v1")
app.include_router(programs.router, prefix="/api/v1")
app.include_router(questions.router, prefix="/api/v1")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
