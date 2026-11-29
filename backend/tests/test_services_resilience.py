import asyncio
from unittest.mock import AsyncMock, patch

from app.main import app
from app.services.circuit_breaker import CircuitBreaker
from app.services.geocoding import POPULAR_CITIES, search_cities
from app.services.http_client import close_http_client, get_http_client
from fastapi.testclient import TestClient

client = TestClient(app)


def test_circuit_breaker_state_transitions():
    """Verify circuit breaker trips to OPEN after threshold failures and recovers to CLOSED."""
    cb = CircuitBreaker("test-service", failure_threshold=3, recovery_timeout=0.1)
    assert cb.state == "CLOSED"
    assert cb.can_execute() is True

    # Record 2 failures - still closed
    cb.record_failure(RuntimeError("Transient error 1"))
    cb.record_failure(RuntimeError("Transient error 2"))
    assert cb.state == "CLOSED"
    assert cb.can_execute() is True

    # 3rd failure trips the breaker to OPEN
    cb.record_failure(RuntimeError("Trip error 3"))
    assert cb.state == "OPEN"
    assert cb.can_execute() is False

    # Wait for recovery timeout
    asyncio.run(asyncio.sleep(0.15))
    # can_execute should now transition to HALF_OPEN probe state
    assert cb.can_execute() is True
    assert cb.state == "HALF_OPEN"

    # Successful probe resets to CLOSED
    cb.record_success()
    assert cb.state == "CLOSED"
    assert cb.failure_count == 0


def test_geocoding_search_cities_offline_and_fallback():
    """Verify search_cities returns default popular cities when offline or query is short."""
    # Short query returns top popular cities
    short_res = asyncio.run(search_cities("a"))
    assert len(short_res) <= 6
    assert short_res[0]["name"] == POPULAR_CITIES[0]["name"]

    # When network fails, fall back to matching local popular cities
    with patch("app.services.geocoding.get_http_client") as mock_http:
        mock_client = AsyncMock()
        mock_client.get.side_effect = RuntimeError("DNS resolution error")
        mock_http.return_value = mock_client

        fallback_res = asyncio.run(search_cities("London"))
        assert len(fallback_res) >= 1
        assert fallback_res[0]["name"] == "London"


def test_http_client_singleton_lifecycle():
    """Verify singleton lifecycle of HTTP client and graceful cleanup."""
    cli1 = get_http_client()
    cli2 = get_http_client()
    assert cli1 is cli2
    assert not cli1.is_closed

    asyncio.run(close_http_client())
    cli3 = get_http_client()
    assert not cli3.is_closed
    asyncio.run(close_http_client())


@patch("app.routers.air_quality.fetch_real_air_quality", new_callable=AsyncMock)
def test_compare_locations_endpoint(mock_fetch_aq):
    """Verify /api/air-quality/compare fetches multi-location metrics."""
    mock_fetch_aq.return_value = {
        "city": "TestCity",
        "pollutants": {
            "aqi_us": 85,
            "aqi_category": "Moderate",
            "pm2_5": 28.0,
            "pm10": 55.0,
            "no2": 22.0,
            "so2": 10.0,
            "co": 600.0,
            "o3": 45.0,
            "primary_pollutant": "PM2.5",
            "health_recommendation": "Sensitive individuals should limit outdoor exertion.",
        },
        "weather": {
            "temperature": 22.0,
            "humidity": 50,
            "wind_speed": 12.0,
            "wind_direction_deg": 270,
            "weather_condition": "Clear",
        },
        "hourly_trends": [],
        "daily_trends": [],
        "safe_window_today": {
            "recommended_time": "12:00 - 16:00",
            "expected_pm25": 20.0,
            "expected_aqi": 65,
            "is_advisable": True,
            "advice": "Good ventilation window.",
        },
    }

    payload = {
        "cities": [
            {"name": "London", "lat": 51.5074, "lon": -0.1278},
            {"name": "Beijing", "lat": 39.9042, "lon": 116.4074},
        ]
    }
    res = client.post("/api/air-quality/compare", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "comparisons" in data
    assert len(data["comparisons"]) == 2
