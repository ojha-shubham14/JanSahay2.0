"""Production-hardening behaviour: CORS, limits, safe failures and health."""

import json
import logging
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.config import (
    LOCAL_FRONTEND_ORIGINS,
    PRODUCTION_FRONTEND_ORIGIN,
    Settings,
    settings,
)
from app.core.db import get_db
from app.core.hardening import FixedWindowRateLimiter
from app.main import app

API_PREFIX = "/api/v1"


@pytest.fixture()
def db_client(db_session: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_allowed_cors_origins_contain_production_and_local_origins_without_wildcard() -> None:
    origins = Settings(_env_file=None, FRONTEND_ORIGIN="*").allowed_cors_origins

    assert PRODUCTION_FRONTEND_ORIGIN == "https://ojha-shubham14.github.io"
    assert PRODUCTION_FRONTEND_ORIGIN in origins
    for origin in LOCAL_FRONTEND_ORIGINS:
        assert origin in origins
    assert "*" not in origins


def test_configured_frontend_origin_is_added_when_explicit() -> None:
    custom = "https://preview.example.test"
    origins = Settings(_env_file=None, FRONTEND_ORIGIN=custom).allowed_cors_origins

    assert custom in origins
    assert "*" not in origins


def test_production_cors_allows_configured_origin_but_not_localhost() -> None:
    vercel_origin = "https://jansahay.example.test"
    origins = Settings(
        _env_file=None,
        APP_ENV="production",
        FRONTEND_ORIGIN=(
            f"{vercel_origin},{LOCAL_FRONTEND_ORIGINS[0]},"
            "http://127.0.0.1:5173,http://[::1]:5173"
        ),
    ).allowed_cors_origins

    assert vercel_origin in origins
    assert PRODUCTION_FRONTEND_ORIGIN in origins
    for local_origin in (*LOCAL_FRONTEND_ORIGINS, "http://[::1]:5173"):
        assert local_origin not in origins
    assert "*" not in origins


def test_production_cors_ignores_default_localhost_frontend_origin() -> None:
    origins = Settings(_env_file=None, APP_ENV="production").allowed_cors_origins

    assert PRODUCTION_FRONTEND_ORIGIN in origins
    for local_origin in LOCAL_FRONTEND_ORIGINS:
        assert local_origin not in origins


def test_cors_preflight_allows_production_and_local_origins_without_credentials() -> None:
    with TestClient(app) as client:
        for origin in (PRODUCTION_FRONTEND_ORIGIN, *LOCAL_FRONTEND_ORIGINS):
            response = client.options(
                f"{API_PREFIX}/match",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type",
                },
            )

            assert response.status_code == 200
            assert response.headers["access-control-allow-origin"] == origin
            assert response.headers.get("access-control-allow-credentials") is None


def test_cors_preflight_rejects_unknown_origin() -> None:
    with TestClient(app) as client:
        response = client.options(
            f"{API_PREFIX}/match",
            headers={
                "Origin": "https://not-allowed.example.test",
                "Access-Control-Request-Method": "POST",
            },
        )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_match_rejects_oversized_body_with_structured_413() -> None:
    oversized = "sensitive-answer-" + "x" * (settings.MAX_REQUEST_BODY_BYTES + 1)
    with TestClient(app) as client:
        response = client.post(
            f"{API_PREFIX}/match",
            content=json.dumps({"answers": {"note": oversized}}),
            headers={"content-type": "application/json"},
        )

    assert response.status_code == 413
    assert response.json() == {
        "error": {
            "code": "payload_too_large",
            "message": "Request body is too large.",
            "fields": {},
        }
    }
    assert "sensitive-answer" not in response.text


def test_banks_rejects_oversized_body_and_never_echoes_coordinates() -> None:
    content = (
        '{"scheme_slug": "pm-vidyalaxmi", "latitude": 28.6315, '
        '"longitude": 77.2167, "padding": "'
        + "x" * (settings.MAX_REQUEST_BODY_BYTES + 1)
        + '"}'
    )
    with TestClient(app) as client:
        response = client.post(
            f"{API_PREFIX}/banks/nearby",
            content=content,
            headers={"content-type": "application/json"},
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "payload_too_large"
    assert "28.6315" not in response.text
    assert "77.2167" not in response.text


def test_payload_limit_applies_without_content_length() -> None:
    body = (
        '{"answers": {"note": "'
        + "x" * (settings.MAX_REQUEST_BODY_BYTES + 1)
        + '"}}'
    ).encode()

    def chunks() -> Generator[bytes, None, None]:
        yield body[:100]
        yield body[100:]

    with TestClient(app) as client:
        response = client.post(
            f"{API_PREFIX}/match",
            content=chunks(),
            headers={"content-type": "application/json"},
        )

    assert response.status_code == 413
    assert response.json()["error"]["code"] == "payload_too_large"


def test_small_body_without_content_length_still_reaches_validation() -> None:
    body = b'{"answers": {}, "unexpected": 1}'

    def chunks() -> Generator[bytes, None, None]:
        yield body[:10]
        yield body[10:]

    with TestClient(app) as client:
        response = client.post(
            f"{API_PREFIX}/match",
            content=chunks(),
            headers={"content-type": "application/json"},
        )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_fixed_window_rate_limiter_resets_and_reports_retry_after() -> None:
    now = [100.0]
    limiter = FixedWindowRateLimiter(clock=lambda: now[0])

    assert limiter.check("client", 2, 60) == (True, 0)
    assert limiter.check("client", 2, 60) == (True, 0)
    assert limiter.check("client", 2, 60) == (False, 60)

    now[0] = 130.0
    assert limiter.check("client", 2, 60) == (False, 30)

    now[0] = 160.0
    assert limiter.check("client", 2, 60) == (True, 0)


def test_match_rate_limit_returns_structured_429_with_retry_after() -> None:
    payload = {"answers": {}, "unexpected": 1}
    with TestClient(app) as client:
        for _ in range(settings.MATCH_RATE_LIMIT_REQUESTS):
            response = client.post(f"{API_PREFIX}/match", json=payload)
            assert response.status_code == 422

        blocked = client.post(
            f"{API_PREFIX}/match",
            json=payload,
            headers={"Origin": PRODUCTION_FRONTEND_ORIGIN},
        )

        assert blocked.status_code == 429
        assert blocked.json() == {
            "error": {
                "code": "rate_limited",
                "message": "Too many requests. Please wait a moment and try again.",
                "fields": {},
            }
        }
        assert int(blocked.headers["retry-after"]) >= 1
        assert (
            blocked.headers["access-control-allow-origin"]
            == PRODUCTION_FRONTEND_ORIGIN
        )

        # The other protected route has its own bucket.
        other_route = client.post(
            f"{API_PREFIX}/banks/nearby",
            json={
                "scheme_slug": "not-a-scheme",
                "latitude": 0,
                "longitude": 0,
            },
        )
        assert other_route.status_code == 404


def test_banks_rate_limit_returns_structured_429() -> None:
    body = {
        "scheme_slug": "not-a-scheme",
        "latitude": 0,
        "longitude": 0,
    }
    with TestClient(app) as client:
        for _ in range(settings.BANK_RATE_LIMIT_REQUESTS):
            response = client.post(f"{API_PREFIX}/banks/nearby", json=body)
            assert response.status_code == 404

        blocked = client.post(f"{API_PREFIX}/banks/nearby", json=body)

    assert blocked.status_code == 429
    assert blocked.json()["error"]["code"] == "rate_limited"
    assert int(blocked.headers["retry-after"]) >= 1


def test_rate_limit_resets_on_app_startup() -> None:
    payload = {"answers": {}, "unexpected": 1}
    with TestClient(app) as client:
        for _ in range(settings.MATCH_RATE_LIMIT_REQUESTS):
            assert (
                client.post(f"{API_PREFIX}/match", json=payload).status_code == 422
            )
        assert (
            client.post(f"{API_PREFIX}/match", json=payload).status_code == 429
        )

    with TestClient(app) as fresh_client:
        assert (
            fresh_client.post(f"{API_PREFIX}/match", json=payload).status_code
            == 422
        )


class _BrokenSession:
    def __init__(self, error: BaseException) -> None:
        self._error = error

    def scalars(self, *args: object, **kwargs: object) -> object:
        raise self._error

    def execute(self, *args: object, **kwargs: object) -> object:
        raise self._error

    def close(self) -> None:
        return None


def _database_override(error: BaseException):
    def override_get_db() -> Generator[_BrokenSession, None, None]:
        yield _BrokenSession(error)

    return override_get_db


def test_health_checks_database_and_hides_failure_details(
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.DEBUG)
    error = OperationalError(
        "SELECT secret_sql",
        {"secret_param": "db-secret-detail"},
        Exception("db-secret-detail"),
    )
    app.dependency_overrides[get_db] = _database_override(error)
    try:
        with TestClient(app) as client:
            response = client.get(
                f"{API_PREFIX}/health",
                headers={"Origin": PRODUCTION_FRONTEND_ORIGIN},
            )
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 503
    assert response.json() == {
        "error": {
            "code": "database_unavailable",
            "message": "The service is temporarily unavailable. Please try again.",
            "fields": {},
        }
    }
    assert response.headers["access-control-allow-origin"] == (
        PRODUCTION_FRONTEND_ORIGIN
    )
    assert "db-secret-detail" not in response.text
    assert "db-secret-detail" not in caplog.text
    assert "secret_sql" not in caplog.text


def test_match_database_failure_returns_structured_503_without_answers(
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.DEBUG)
    error = OperationalError("SELECT 1", {}, Exception("db-secret-detail"))
    app.dependency_overrides[get_db] = _database_override(error)
    try:
        with TestClient(app) as client:
            response = client.post(
                f"{API_PREFIX}/match",
                json={"answers": {"age": 424242}},
            )
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "database_unavailable"
    assert "424242" not in response.text
    assert "424242" not in caplog.text
    assert "db-secret-detail" not in response.text
    assert "db-secret-detail" not in caplog.text


def test_unexpected_failure_returns_structured_500_without_details(
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.DEBUG)
    error = RuntimeError("runtime-secret-detail")
    app.dependency_overrides[get_db] = _database_override(error)
    try:
        with TestClient(app) as client:
            response = client.get(
                f"{API_PREFIX}/health",
                headers={"Origin": PRODUCTION_FRONTEND_ORIGIN},
            )
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 500
    assert response.json() == {
        "error": {
            "code": "internal_error",
            "message": "Something went wrong on the server. Please try again.",
            "fields": {},
        }
    }
    assert response.headers["access-control-allow-origin"] == (
        PRODUCTION_FRONTEND_ORIGIN
    )
    assert "runtime-secret-detail" not in response.text
    assert "runtime-secret-detail" not in caplog.text


def test_match_answers_are_not_logged_or_echoed(
    db_client: TestClient,
    caplog: pytest.LogCaptureFixture,
) -> None:
    caplog.set_level(logging.DEBUG)
    private_answer = "private-answer-value-98765"

    response = db_client.post(
        f"{API_PREFIX}/match",
        json={"answers": {"no_such_question": private_answer}},
    )

    assert response.status_code == 422
    assert "no_such_question" in response.json()["error"]["fields"]
    assert private_answer not in response.text
    assert private_answer not in caplog.text
