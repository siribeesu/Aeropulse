import logging
from typing import Any

from .http_client import get_http_client

logger = logging.getLogger("aeropulse.geocoding")

POPULAR_CITIES = [
    {
        "name": "New Delhi",
        "country": "India",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "admin1": "Delhi",
    },
    {
        "name": "Beijing",
        "country": "China",
        "latitude": 39.9042,
        "longitude": 116.4074,
        "admin1": "Beijing",
    },
    {
        "name": "London",
        "country": "United Kingdom",
        "latitude": 51.5074,
        "longitude": -0.1278,
        "admin1": "England",
    },
    {
        "name": "New York",
        "country": "United States",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "admin1": "New York",
    },
    {
        "name": "Los Angeles",
        "country": "United States",
        "latitude": 34.0522,
        "longitude": -118.2437,
        "admin1": "California",
    },
    {
        "name": "Paris",
        "country": "France",
        "latitude": 48.8566,
        "longitude": 2.3522,
        "admin1": "Île-de-France",
    },
    {
        "name": "Tokyo",
        "country": "Japan",
        "latitude": 35.6762,
        "longitude": 139.6503,
        "admin1": "Tokyo",
    },
    {
        "name": "Mumbai",
        "country": "India",
        "latitude": 19.0760,
        "longitude": 72.8777,
        "admin1": "Maharashtra",
    },
    {
        "name": "Lahore",
        "country": "Pakistan",
        "latitude": 31.5497,
        "longitude": 74.3436,
        "admin1": "Punjab",
    },
    {
        "name": "Bangkok",
        "country": "Thailand",
        "latitude": 13.7563,
        "longitude": 100.5018,
        "admin1": "Bangkok",
    },
]


async def search_cities(query: str) -> list[dict[str, Any]]:
    if not query or len(query.strip()) < 2:
        return POPULAR_CITIES[:6]

    url = f"https://geocoding-api.open-meteo.com/v1/search?name={query}&count=8&language=en&format=json"
    client = get_http_client()
    try:
        res = await client.get(url)
        if res.status_code == 200:
            data = res.json()
            results = data.get("results", [])
            formatted = []
            for item in results:
                formatted.append(
                    {
                        "name": item.get("name"),
                        "country": item.get("country", ""),
                        "admin1": item.get("admin1", ""),
                        "latitude": item.get("latitude"),
                        "longitude": item.get("longitude"),
                        "timezone": item.get("timezone", "UTC"),
                    }
                )
            return (
                formatted
                if formatted
                else [c for c in POPULAR_CITIES if query.lower() in c["name"].lower()]
            )
    except Exception as e:
        logger.warning(f"Geocoding network search error: {e}")

    # Fallback to local filter
    return [
        c
        for c in POPULAR_CITIES
        if query.lower() in c["name"].lower() or query.lower() in c["country"].lower()
    ]
