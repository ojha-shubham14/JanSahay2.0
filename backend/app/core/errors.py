from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

_LOCATION_TAGS = frozenset({"query", "path", "body", "header", "cookie"})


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
        content={
            "error": {
                "code": exc.code,
                "message": exc.message,
                "fields": exc.fields,
            }
        },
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
        content={
            "error": {
                "code": "validation_error",
                "message": "Request validation failed",
                "fields": fields,
            }
        },
    )
