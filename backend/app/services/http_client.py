import asyncio

import httpx

from ..config import settings

# Global singleton HTTP client for connection pooling with event-loop awareness
_client: httpx.AsyncClient | None = None
_client_loop: asyncio.AbstractEventLoop | None = None


def get_http_client() -> httpx.AsyncClient:
    global _client, _client_loop
    try:
        current_loop = asyncio.get_running_loop()
    except RuntimeError:
        current_loop = None

    if _client is None or _client.is_closed or _client_loop != current_loop:
        limits = httpx.Limits(
            max_keepalive_connections=50, max_connections=200, keepalive_expiry=30.0
        )
        timeout = httpx.Timeout(settings.EXTERNAL_API_TIMEOUT_SECONDS, connect=4.0)
        _client = httpx.AsyncClient(
            limits=limits,
            timeout=timeout,
            headers={"User-Agent": "AeroPulse-CleanAir-Platform/1.0.0"},
        )
        _client_loop = current_loop
    return _client


async def close_http_client():
    global _client, _client_loop
    if _client is not None and not _client.is_closed:
        await _client.aclose()
        _client = None
        _client_loop = None
