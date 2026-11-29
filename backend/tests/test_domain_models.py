import asyncio
from unittest.mock import AsyncMock, patch

from app.domain.constants import (
    WHO_2021_GUIDELINES,
    AQICategory,
    get_aqi_breakpoint,
)
from app.services.air_quality import (
    categorize_aqi,
    fetch_real_air_quality,
    get_air_quality_telemetry,
)


def test_aqi_breakpoint_tiers_and_colors():
    """Verify all EPA AQI tiers map to official categories, color codes, and advisory text."""
    # Good
    bp_good = get_aqi_breakpoint(25)
    assert bp_good.category == AQICategory.GOOD
    assert bp_good.color_code == "#10b981"
    assert "satisfactory" in bp_good.health_advisory.lower()

    # Moderate
    bp_mod = get_aqi_breakpoint(75)
    assert bp_mod.category == AQICategory.MODERATE
    assert bp_mod.color_code == "#eab308"

    # Poor (Sensitive)
    bp_sens = get_aqi_breakpoint(125)
    assert bp_sens.category == AQICategory.POOR_SENSITIVE
    assert bp_sens.color_code == "#f97316"

    # Unhealthy
    bp_unhealthy = get_aqi_breakpoint(175)
    assert bp_unhealthy.category == AQICategory.POOR_UNHEALTHY
    assert bp_unhealthy.color_code == "#ef4444"

    # Very Poor
    bp_vpoor = get_aqi_breakpoint(250)
    assert bp_vpoor.category == AQICategory.VERY_POOR
    assert bp_vpoor.color_code == "#a855f7"

    # Hazardous
    bp_haz = get_aqi_breakpoint(350)
    assert bp_haz.category == AQICategory.HAZARDOUS
    assert bp_haz.color_code == "#881337"


def test_aqi_breakpoint_boundary_and_clamping():
    """Verify strict boundary transitions and out-of-range clamping."""
    assert get_aqi_breakpoint(0).category == AQICategory.GOOD
    assert get_aqi_breakpoint(50).category == AQICategory.GOOD
    assert get_aqi_breakpoint(51).category == AQICategory.MODERATE
    assert get_aqi_breakpoint(100).category == AQICategory.MODERATE
    assert get_aqi_breakpoint(101).category == AQICategory.POOR_SENSITIVE
    assert get_aqi_breakpoint(150).category == AQICategory.POOR_SENSITIVE
    assert get_aqi_breakpoint(151).category == AQICategory.POOR_UNHEALTHY
    assert get_aqi_breakpoint(200).category == AQICategory.POOR_UNHEALTHY
    assert get_aqi_breakpoint(201).category == AQICategory.VERY_POOR
    assert get_aqi_breakpoint(300).category == AQICategory.VERY_POOR
    assert get_aqi_breakpoint(301).category == AQICategory.HAZARDOUS
    assert get_aqi_breakpoint(500).category == AQICategory.HAZARDOUS

    # Out-of-range values clamped
    assert get_aqi_breakpoint(-20).category == AQICategory.GOOD
    assert get_aqi_breakpoint(999).category == AQICategory.HAZARDOUS


def test_who_2021_guidelines_limits():
    """Verify standard WHO 2021 24h limits exist for primary air quality pollutants."""
    assert WHO_2021_GUIDELINES["pm2_5"] == 15.0
    assert WHO_2021_GUIDELINES["pm10"] == 45.0
    assert WHO_2021_GUIDELINES["no2"] == 25.0
    assert WHO_2021_GUIDELINES["so2"] == 40.0
    assert WHO_2021_GUIDELINES["o3"] == 100.0


def test_categorize_aqi_delegation():
    """Verify categorize_aqi returns 3-tuple (category, health_text, color)."""
    cat, health, color = categorize_aqi(45)
    assert cat == "Good"
    assert color == "#10b981"
    assert isinstance(health, str)


def test_cache_stampede_and_telemetry():
    """Verify concurrent requests for the same coordinates share the in-flight fetch and update telemetry."""

    async def _test():
        raw_aq = {
            "current": {
                "us_aqi": 88,
                "pm2_5": 30.5,
                "pm10": 55.0,
                "nitrogen_dioxide": 22.0,
                "sulphur_dioxide": 8.0,
                "carbon_monoxide": 400.0,
                "ozone": 35.0,
            },
            "hourly": {
                "time": ["2026-11-29T12:00"],
                "us_aqi": [88],
                "pm2_5": [30.5],
                "pm10": [55.0],
                "nitrogen_dioxide": [22.0],
                "carbon_monoxide": [400.0],
                "ozone": [35.0],
            },
        }

        raw_weather = {
            "current": {
                "temperature_2m": 22.5,
                "relative_humidity_2m": 45.0,
                "wind_speed_10m": 12.0,
                "wind_direction_10m": 180.0,
                "weather_code": 1,
            }
        }

        mock_aq_response = AsyncMock()
        mock_aq_response.status_code = 200
        mock_aq_response.json = lambda: raw_aq

        mock_weather_response = AsyncMock()
        mock_weather_response.status_code = 200
        mock_weather_response.json = lambda: raw_weather

        with patch("app.services.air_quality.get_http_client") as mock_client_factory:
            mock_client = AsyncMock()
            mock_client.get.side_effect = [mock_aq_response, mock_weather_response]
            mock_client_factory.return_value = mock_client

            tasks = [
                fetch_real_air_quality(48.8566, 2.3522, "Paris")
                for _ in range(5)
            ]
            results = await asyncio.gather(*tasks)

            assert len(results) == 5
            assert results[0]["pollutants"]["aqi_us"] == 88

            telemetry = get_air_quality_telemetry()
            assert telemetry["cached_entries"] >= 1
            assert "cache_hits" in telemetry
            assert "cache_misses" in telemetry
            assert "upstream_requests" in telemetry

    asyncio.run(_test())
