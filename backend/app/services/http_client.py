import httpx
from typing import Optional
from ..config import settings

# Global singleton HTTP client for connection pooling
_client: Optional[httpx.AsyncClient] = None

def get_http_client() -> httpx.AsyncClient:
    global _client
    if _client is None or _client.is_closed:
        limits = httpx.Limits(max_keepalive_connections=50, max_connections=200, keepalive_expiry=30.0)
        timeout = httpx.Timeout(settings.EXTERNAL_API_TIMEOUT_SECONDS, connect=4.0)
        _client = httpx.AsyncClient(
            limits=limits,
            timeout=timeout,
            headers={"User-Agent": "AeroPulse-CleanAir-Platform/1.0.0"}
        )
    return _client

async def close_http_client():
    global _client
    if _client is not None and not _client.is_closed:
        await _client.aclose()
        _client = None
