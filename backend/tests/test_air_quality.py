import pytest
import asyncio
from app.services.air_quality import categorize_aqi, fetch_real_air_quality, _CACHE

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

def test_fetch_real_air_quality_delhi():
    """Verify real atmospheric ingestion returns complete telemetry for New Delhi."""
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
    lat, lon = 28.6139, 77.2090
    first_call = asyncio.run(fetch_real_air_quality(lat, lon, "New Delhi"))
    second_call = asyncio.run(fetch_real_air_quality(lat, lon, "New Delhi"))
    
    # Both should have identical timestamp and telemetry
    assert first_call["timestamp"] == second_call["timestamp"]
    assert first_call["pollutants"]["aqi_us"] == second_call["pollutants"]["aqi_us"]
