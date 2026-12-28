import logging
from typing import Any

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.types import Scope

_LOCATION_TAGS = frozenset({"query", "path", "body", "header", "cookie"})
logger = logging.getLogger("jansahay.api")


def error_body(
    code: str, message: str, fields: dict[str, Any] | None = None
) -> dict[str, Any]:
    """The documented error envelope shared by every failure response."""
    return {
        "error": {
            "code": code,
            "message": message,
            "fields": fields or {},
        }
    }


def log_safe_failure(scope: Scope, exc: BaseException) -> None:
    """Log only route metadata and the exception class.

    Request bodies (match answers, coordinates), query strings and raw
    database or third-party exception messages are deliberately excluded.
    """
    method = str(scope.get("method", ""))
    route = scope.get("route")
    path = getattr(route, "path", None) or str(scope.get("path", ""))
    logger.error(
        "request_failed method=%s path=%s error_type=%s",
        method,
        path,
        type(exc).__name__,
    )


class ApiError(Exception):
    """Error raised by routers, serialized as {error: {code, message, fields}}."""

    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        fields: dict | None = None,
    ) -> None:
        self.status_code = status_code
        self.code = code
        self.message = message
        self.fields = fields or {}
        super().__init__(message)


def _field_name(loc: tuple[str | int, ...]) -> str:
    """Use the last loc element, falling back when loc is only a location tag."""
    if loc:
        candidate = loc[-1]
        if isinstance(candidate, str) and not (
            len(loc) == 1 and candidate in _LOCATION_TAGS
        ):
            return candidate
    return "request"


async def api_error_handler(request: Request, exc: ApiError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content=error_body(exc.code, exc.message, exc.fields),
    )


async def validation_error_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    """Map request-validation failures onto the documented error body."""
    fields: dict[str, str] = {}
    for error in exc.errors():
        loc = tuple(error.get("loc", ()))
        fields.setdefault(
            _field_name(loc), str(error.get("msg", "Invalid value"))
        )
    return JSONResponse(
        status_code=422,
        content=error_body(
            "validation_error", "Request validation failed", fields
        ),
    )


async def database_error_handler(
    request: Request, exc: SQLAlchemyError
) -> JSONResponse:
    """Return a structured 503 without exposing database details."""
    log_safe_failure(request.scope, exc)
    return JSONResponse(
        status_code=503,
        content=error_body(
            "database_unavailable",
            "The service is temporarily unavailable. Please try again.",
        ),
    )
