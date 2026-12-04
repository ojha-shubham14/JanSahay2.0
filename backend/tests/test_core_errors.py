import asyncio
import json
from typing import Any

from fastapi.exceptions import RequestValidationError

from app.core.errors import validation_error_handler


def _handle(errors: list[dict[str, Any]]) -> Any:
    exc = RequestValidationError(errors)
    return asyncio.run(validation_error_handler(None, exc))  # type: ignore[arg-type]


def test_duplicate_field_keeps_first_message() -> None:
    response = _handle(
        [
            {"loc": ("query", "status"), "msg": "first", "input": "x"},
            {"loc": ("query", "status"), "msg": "second", "input": "x"},
        ]
    )

    assert response.status_code == 422
    assert json.loads(response.body) == {
        "error": {
            "code": "validation_error",
            "message": "Request validation failed",
            "fields": {"status": "first"},
        }
    }


def test_loc_with_only_location_uses_fallback() -> None:
    response = _handle(
        [{"loc": ("body",), "msg": "body invalid", "input": {}}]
    )

    body = json.loads(response.body)
    assert body["error"]["fields"] == {"request": "body invalid"}


def test_raw_input_value_is_not_returned() -> None:
    response = _handle(
        [
            {
                "loc": ("query", "category_id"),
                "msg": "Input should be a valid integer",
                "input": "secret-value",
            }
        ]
    )

    assert "secret-value" not in response.body.decode()
    assert json.loads(response.body)["error"]["fields"] == {
        "category_id": "Input should be a valid integer"
    }
