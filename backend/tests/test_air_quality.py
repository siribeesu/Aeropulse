import asyncio
from unittest.mock import AsyncMock, MagicMock, patch

from app.services.air_quality import _CACHE, categorize_aqi, fetch_real_air_quality


def test_categorize_aqi_boundaries():
    """Verify EPA AQI scale categories and color mappings across all 6 tiers."""
    cat, desc, color = categorize_aqi(25)
    assert cat == "Good"
    assert color == "#10b981"

    cat, desc, color = categorize_aqi(75)
    assert cat == "Moderate"
    assert color == "#eab308"

    cat, desc, color = categorize_aqi(125)
    assert "Sensitive" in cat
    assert color == "#f97316"

    cat, desc, color = categorize_aqi(175)
    assert "Unhealthy" in cat
    assert color == "#ef4444"

    cat, desc, color = categorize_aqi(250)
    assert cat == "Very Poor"
    assert color == "#a855f7"

    cat, desc, color = categorize_aqi(380)
    assert "Hazardous" in cat
    assert color == "#881337"


def _create_mock_client():
    times = [f"2026-11-29T{h:02d}:00" for h in range(48)]
    aq_data = {
        "current": {
            "us_aqi": 180,
            "pm10": 130.0,
            "pm2_5": 85.0,
            "carbon_monoxide": 520.0,
            "nitrogen_dioxide": 42.0,
            "sulphur_dioxide": 14.0,
            "ozone": 32.0,
        },
        "hourly": {
            "time": times,
            "pm10": [130.0] * 48,
            "pm2_5": [85.0] * 48,
            "us_aqi": [180] * 48,
            "carbon_monoxide": [520.0] * 48,
            "nitrogen_dioxide": [42.0] * 48,
            "ozone": [32.0] * 48,
        },
    }
    weather_data = {
        "current": {
            "temperature_2m": 22.5,
            "relative_humidity_2m": 58.0,
            "wind_speed_10m": 6.2,
            "wind_direction_deg": 190.0,
            "weather_code": 1,
        }
    }

    mock_client = MagicMock()

    async def mock_get(url):
        res = MagicMock()
        res.status_code = 200
        if "air-quality" in url:
            res.json.return_value = aq_data
        else:
            res.json.return_value = weather_data
        return res

    mock_client.get = AsyncMock(side_effect=mock_get)
    return mock_client


def test_fetch_real_air_quality_delhi():
    """Verify atmospheric ingestion returns complete telemetry for New Delhi."""
    with patch(
        "app.services.air_quality.get_http_client", return_value=_create_mock_client()
    ):
        _CACHE.clear()
        data = asyncio.run(fetch_real_air_quality(28.6139, 77.2090, "New Delhi"))

        assert data["city"] == "New Delhi"
        assert "pollutants" in data
        assert "weather" in data
        assert "hourly_trends" in data
        assert "daily_trends" in data
        assert "safe_window_today" in data

        # Atmospheric ranges
        assert data["pollutants"]["aqi_us"] >= 0
        assert data["pollutants"]["pm2_5"] >= 0
        assert data["pollutants"]["pm10"] >= 0
        assert len(data["hourly_trends"]) >= 24


def test_air_quality_cache_hit():
    """Verify in-memory LRU cache serves subsequent requests instantly."""
    with patch(
        "app.services.air_quality.get_http_client", return_value=_create_mock_client()
    ):
        _CACHE.clear()
        lat, lon = 28.6139, 77.2090
        first_call = asyncio.run(fetch_real_air_quality(lat, lon, "New Delhi"))
        second_call = asyncio.run(fetch_real_air_quality(lat, lon, "New Delhi"))

        # Both should have identical timestamp and telemetry
        assert first_call["timestamp"] == second_call["timestamp"]
        assert first_call["pollutants"]["aqi_us"] == second_call["pollutants"]["aqi_us"]


def test_air_quality_upstream_failure_fallback():
    """Verify fallback data is safely generated when upstream atmospheric APIs are unreachable."""
    failing_client = MagicMock()
    failing_client.get = AsyncMock(side_effect=Exception("Connection refused"))
    with patch("app.services.air_quality.get_http_client", return_value=failing_client):
        _CACHE.clear()
        data = asyncio.run(fetch_real_air_quality(28.6139, 77.2090, "New Delhi"))
        assert data["city"] == "New Delhi"
        assert len(data["hourly_trends"]) == 24
        assert "alerts" in data
