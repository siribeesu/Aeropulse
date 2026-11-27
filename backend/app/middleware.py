import time
import logging
from typing import Dict, Tuple
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse
from .config import settings

logger = logging.getLogger("aeropulse.security")

# Rate limit storage: { ip: (request_count, reset_timestamp) }
_RATE_LIMIT_STORE: Dict[str, Tuple[int, float]] = {}
_LAST_CLEANUP = time.time()
_MAX_RATE_LIMIT_ENTRIES = 10000

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Permissions-Policy"] = "geolocation=(self), microphone=(), camera=()"
        return response

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if not settings.RATE_LIMIT_ENABLED:
            return await call_next(request)
            
        # Bypass healthcheck and docs
        if request.url.path in ["/", "/health", "/docs", "/openapi.json"]:
            return await call_next(request)

        # Extract client IP securely behind proxies (Vercel, Cloudflare, AWS ALB)
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            client_ip = forwarded.split(",")[0].strip()
        else:
            client_ip = request.headers.get("x-real-ip") or (request.client.host if request.client else "127.0.0.1")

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
                for ip, _ in sorted_entries[:len(sorted_entries) // 5]:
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
                        "retry_after": retry_after
                    },
                    headers={"Retry-After": str(retry_after)}
                )
            _RATE_LIMIT_STORE[client_ip] = (count + 1, reset_time)

        response = await call_next(request)
        return response

class RequestTimingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start) * 1000.0
        response.headers["X-Response-Time-Ms"] = f"{duration_ms:.2f}"
        return response
