"""Small, dependency-free request guards for the public write routes.

These are pragmatic safeguards for a single-process deployment. Rate-limit
counters live in process memory and reset when the app starts; they do not
inspect or log request bodies.
"""

import math
import threading
import time
from collections.abc import Callable, Mapping

from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.errors import error_body, log_safe_failure

_BODY_METHODS = frozenset({"POST", "PUT", "PATCH"})
_RATE_LIMITED_METHODS = frozenset({"POST"})


class FixedWindowRateLimiter:
    """In-memory fixed-window counter keyed by client and route."""

    def __init__(
        self, clock: Callable[[], float] = time.monotonic
    ) -> None:
        self._clock = clock
        self._lock = threading.Lock()
        self._entries: dict[str, tuple[float, int]] = {}

    def check(
        self, key: str, limit: int, window_seconds: float
    ) -> tuple[bool, int]:
        """Return (allowed, retry_after_seconds)."""
        now = self._clock()
        with self._lock:
            if len(self._entries) >= 256:
                self._entries = {
                    entry_key: entry
                    for entry_key, entry in self._entries.items()
                    if now - entry[0] < window_seconds
                }
            entry = self._entries.get(key)
            if entry is None or now - entry[0] >= window_seconds:
                self._entries[key] = (now, 1)
                return True, 0
            window_start, count = entry
            if count >= limit:
                remaining = window_seconds - (now - window_start)
                return False, max(1, math.ceil(remaining))
            self._entries[key] = (window_start, count + 1)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._entries.clear()


class RateLimitMiddleware:
    """Return a structured 429 when a protected route is called too often."""

    def __init__(
        self,
        app: ASGIApp,
        *,
        limiter: FixedWindowRateLimiter,
        route_limits: Mapping[str, int],
        window_seconds: float,
    ) -> None:
        self.app = app
        self.limiter = limiter
        self.route_limits = dict(route_limits)
        self.window_seconds = window_seconds

    async def __call__(
        self, scope: Scope, receive: Receive, send: Send
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        method = str(scope.get("method", "")).upper()
        path = str(scope.get("path", ""))
        limit = self.route_limits.get(path)
        if method not in _RATE_LIMITED_METHODS or limit is None:
            await self.app(scope, receive, send)
            return

        client = scope.get("client")
        host = (
            client[0]
            if isinstance(client, (tuple, list)) and client and client[0]
            else "unknown"
        )
        allowed, retry_after = self.limiter.check(
            f"{host}|{path}", limit, self.window_seconds
        )
        if not allowed:
            response = JSONResponse(
                status_code=429,
                content=error_body(
                    "rate_limited",
                    "Too many requests. Please wait a moment and try again.",
                ),
                headers={"Retry-After": str(retry_after)},
            )
            await response(scope, receive, send)
            return

        await self.app(scope, receive, send)


class PayloadSizeLimitMiddleware:
    """Cap request bodies on the public POST routes, even without a length."""

    def __init__(
        self, app: ASGIApp, *, max_bytes: int, paths: frozenset[str]
    ) -> None:
        self.app = app
        self.max_bytes = max_bytes
        self.paths = paths

    async def __call__(
        self, scope: Scope, receive: Receive, send: Send
    ) -> None:
        if (
            scope["type"] != "http"
            or str(scope.get("method", "")).upper() not in _BODY_METHODS
            or str(scope.get("path", "")) not in self.paths
        ):
            await self.app(scope, receive, send)
            return

        declared = _declared_content_length(scope)
        if declared is not None and declared > self.max_bytes:
            await _reject_too_large(scope, receive, send)
            return

        chunks: list[bytes] = []
        total = 0
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            if message["type"] != "http.request":
                continue
            chunk = message.get("body", b"")
            total += len(chunk)
            if total > self.max_bytes:
                await _reject_too_large(scope, receive, send)
                return
            chunks.append(chunk)
            if not message.get("more_body", False):
                break

        body = b"".join(chunks)
        delivered = False

        async def replay_receive() -> Message:
            nonlocal delivered
            if not delivered:
                delivered = True
                return {
                    "type": "http.request",
                    "body": body,
                    "more_body": False,
                }
            return await receive()

        await self.app(scope, replay_receive, send)


class UnhandledErrorMiddleware:
    """Convert unexpected exceptions into the documented JSON 500 envelope."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(
        self, scope: Scope, receive: Receive, send: Send
    ) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        response_started = False

        async def tracking_send(message: Message) -> None:
            nonlocal response_started
            if message["type"] == "http.response.start":
                response_started = True
            await send(message)

        try:
            await self.app(scope, receive, tracking_send)
        except Exception as exc:
            log_safe_failure(scope, exc)
            if response_started:
                raise
            response = JSONResponse(
                status_code=500,
                content=error_body(
                    "internal_error",
                    "Something went wrong on the server. Please try again.",
                ),
            )
            await response(scope, receive, send)


def _declared_content_length(scope: Scope) -> int | None:
    for raw_name, raw_value in scope.get("headers", []):
        if raw_name.lower() != b"content-length":
            continue
        try:
            value = int(raw_value)
        except ValueError:
            return None
        return value if value >= 0 else None
    return None


async def _reject_too_large(
    scope: Scope, receive: Receive, send: Send
) -> None:
    response = JSONResponse(
        status_code=413,
        content=error_body("payload_too_large", "Request body is too large."),
    )
    await response(scope, receive, send)
