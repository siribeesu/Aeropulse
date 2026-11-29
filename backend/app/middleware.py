import logging
import os
import time
import uuid

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from .config import settings

logger = logging.getLogger("aeropulse.security")

# Rate limit storage: { ip: (request_count, reset_timestamp) }
_RATE_LIMIT_STORE: dict[str, tuple[int, float]] = {}
_LAST_CLEANUP = time.time()
_MAX_RATE_LIMIT_ENTRIES = 10000


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Permissions-Policy"] = "geolocation=(self), microphone=(), camera=()"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
        response.headers["Cross-Origin-Embedder-Policy"] = "credentialless"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline'; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com data:; "
            "img-src 'self' data: https: blob:; "
            "connect-src 'self' https://*.open-meteo.com https://generativelanguage.googleapis.com https://api.openai.com; "
            "frame-ancestors 'none';"
        )
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if not settings.RATE_LIMIT_ENABLED:
            return await call_next(request)

        # Bypass healthcheck and docs
        if request.url.path in ["/", "/health", "/docs", "/openapi.json"]:
            return await call_next(request)

        # Extract client IP securely; only trust X-Forwarded-For if peer is in TRUSTED_PROXIES or Vercel
        peer_ip = request.client.host if request.client else "127.0.0.1"
        trusted_proxies = [p.strip() for p in settings.TRUSTED_PROXIES.split(",") if p.strip()]
        is_trusted_proxy = (
            peer_ip in trusted_proxies
            or getattr(settings, "TRUST_PROXY", False)
            or bool(os.getenv("VERCEL"))
        )

        forwarded = request.headers.get("x-forwarded-for")
        if is_trusted_proxy and forwarded:
            client_ip = forwarded.split(",")[0].strip()
        else:
            client_ip = (
                request.headers.get("x-real-ip") if is_trusted_proxy else peer_ip
            ) or peer_ip

        now = time.time()

        # Periodic cleanup of expired rate limit entries every 5 minutes or if bounded store exceeds limit
        global _LAST_CLEANUP
        if now - _LAST_CLEANUP > 300 or len(_RATE_LIMIT_STORE) > _MAX_RATE_LIMIT_ENTRIES:
            expired_keys = [ip for ip, (_, reset) in _RATE_LIMIT_STORE.items() if now > reset]
            for ip in expired_keys:
                _RATE_LIMIT_STORE.pop(ip, None)

            # If still exceeding capacity under attack, evict oldest 20%
            if len(_RATE_LIMIT_STORE) > _MAX_RATE_LIMIT_ENTRIES:
                sorted_entries = sorted(_RATE_LIMIT_STORE.items(), key=lambda item: item[1][1])
                for ip, _ in sorted_entries[: len(sorted_entries) // 5]:
                    _RATE_LIMIT_STORE.pop(ip, None)

            _LAST_CLEANUP = now

        count, reset_time = _RATE_LIMIT_STORE.get(client_ip, (0, now + 60.0))

        if now > reset_time:
            # Window expired, reset
            _RATE_LIMIT_STORE[client_ip] = (1, now + 60.0)
        else:
            if count >= settings.RATE_LIMIT_REQUESTS_PER_MINUTE:
                retry_after = int(reset_time - now) + 1
                return JSONResponse(
                    status_code=429,
                    content={
                        "error": "Too Many Requests",
                        "message": f"Rate limit exceeded ({settings.RATE_LIMIT_REQUESTS_PER_MINUTE} req/min). Please try again in {retry_after} seconds.",
                        "retry_after": retry_after,
                    },
                    headers={"Retry-After": str(retry_after)},
                )
            _RATE_LIMIT_STORE[client_ip] = (count + 1, reset_time)

        return await call_next(request)


_LATENCY_HISTORY: list[float] = []
_MAX_LATENCY_HISTORY = 1000


def get_latency_metrics() -> dict[str, float]:
    """Calculate rolling latency percentiles (p50, p95, p99) and sample count."""
    if not _LATENCY_HISTORY:
        return {
            "samples_count": 0,
            "p50_ms": 0.0,
            "p95_ms": 0.0,
            "p99_ms": 0.0,
            "avg_ms": 0.0,
        }
    sorted_lats = sorted(_LATENCY_HISTORY)
    n = len(sorted_lats)
    return {
        "samples_count": float(n),
        "p50_ms": round(sorted_lats[int(n * 0.50)], 2),
        "p95_ms": round(sorted_lats[min(n - 1, int(n * 0.95))], 2),
        "p99_ms": round(sorted_lats[min(n - 1, int(n * 0.99))], 2),
        "avg_ms": round(sum(sorted_lats) / n, 2),
    }


class RequestTimingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Generate or propagate correlation request ID
        req_id = request.headers.get("x-request-id") or str(uuid.uuid4())
        request.state.request_id = req_id

        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start) * 1000.0

        if len(_LATENCY_HISTORY) >= _MAX_LATENCY_HISTORY:
            _LATENCY_HISTORY.pop(0)
        _LATENCY_HISTORY.append(duration_ms)

        response.headers["X-Response-Time-Ms"] = f"{duration_ms:.2f}"
        response.headers["X-Request-ID"] = req_id
        return response


class CSRFProtectionMiddleware(BaseHTTPMiddleware):
    """Protects state-changing operations against CSRF when using cookie credentials."""

    async def dispatch(self, request: Request, call_next):
        if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
            # Bypass endpoints that do not operate on authenticated user state
            bypasses = ["/auth/login", "/auth/register", "/health"]
            if not any(request.url.path.endswith(b) for b in bypasses):
                cookie_token = request.cookies.get("access_token")
                auth_header = request.headers.get("authorization", "")
                # Only enforce when relying on ambient cookie auth without explicit Bearer token
                if cookie_token and not auth_header.startswith("Bearer "):
                    origin = request.headers.get("origin") or request.headers.get("referer")
                    if origin:
                        import re

                        origin_clean = origin.split("?")[0].rstrip("/")
                        allowed = any(
                            origin_clean.startswith(allowed_origin)
                            for allowed_origin in settings.cors_origins
                        )
                        if not allowed and settings.CORS_ORIGIN_REGEX:
                            allowed = bool(re.match(settings.CORS_ORIGIN_REGEX, origin_clean))
                        if not allowed:
                            return JSONResponse(
                                status_code=403,
                                content={
                                    "status": "error",
                                    "code": 403,
                                    "message": "CSRF validation failed: Untrusted Origin.",
                                },
                            )
        return await call_next(request)
