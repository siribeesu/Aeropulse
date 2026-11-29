from unittest.mock import AsyncMock, patch

from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_root_endpoint():
    """Verify service information and health check endpoint."""
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert "AeroPulse" in data["service"]
    assert data["status"] == "online"


def test_healthcheck():
    """Verify healthcheck returns healthy or degraded status."""
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert "status" in data
    assert "database" in data


def test_security_headers_present():
    """Verify production security headers are attached to all API responses."""
    res = client.get("/")
    headers = res.headers
    assert headers.get("X-Content-Type-Options") == "nosniff"
    assert headers.get("X-Frame-Options") == "DENY"
    assert "strict-origin" in headers.get("Referrer-Policy", "")
    assert "default-src 'self'" in headers.get("Content-Security-Policy", "")
    assert headers.get("Cross-Origin-Opener-Policy") == "same-origin"
    assert headers.get("Cross-Origin-Resource-Policy") == "same-origin"


def test_air_quality_endpoint_offline_mock():
    """Verify /api/air-quality/current with mocked external telemetry for deterministic offline test."""
    mock_data = {
        "city": "New Delhi",
        "country": "India",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "timestamp": "2026-11-27T12:00:00Z",
        "pollutants": {
            "pm2_5": 82.5,
            "pm10": 135.0,
            "no2": 42.0,
            "so2": 15.0,
            "co": 500.0,
            "o3": 30.0,
            "aqi_us": 165,
            "aqi_category": "Poor / Unhealthy",
            "primary_pollutant": "PM2.5",
            "health_recommendation": "Wear an N95 mask and close windows.",
        },
        "weather": {
            "temperature": 18.0,
            "humidity": 65.0,
            "wind_speed": 4.5,
            "wind_direction_deg": 180.0,
            "weather_condition": "Smog",
        },
        "hourly_trends": [
            {
                "time": "12:00",
                "aqi_us": 165,
                "pm2_5": 82.5,
                "pm10": 135.0,
                "safe_for_ventilation": False,
            }
        ],
        "daily_trends": [
            {
                "date": "2026-11-27",
                "day_name": "Today",
                "avg_aqi": 165,
                "category": "Poor",
                "max_pm2_5": 85.0,
            }
        ],
        "safe_window_today": {
            "recommended_time": "14:00 - 15:00",
            "expected_pm25": 60.0,
            "expected_aqi": 140,
            "is_advisable": False,
            "advice": "Keep windows closed.",
        },
        "alerts": [],
        "source": "Mock Atmospheric Sensor",
    }

    with patch(
        "app.routers.air_quality.fetch_real_air_quality",
        new=AsyncMock(return_value=mock_data),
    ):
        res = client.get(
            "/api/air-quality/current?lat=28.6139&lon=77.2090&city=New%20Delhi"
        )
        assert res.status_code == 200
        data = res.json()
        assert data["city"] == "New Delhi"
        assert data["pollutants"]["aqi_us"] == 165
        assert len(data["hourly_trends"]) == 1


def test_geocoding_search_offline_mock():
    """Verify geocoding endpoint resolves city names to coordinates with offline mock."""
    mock_results = [
        {
            "name": "Delhi",
            "latitude": 28.6519,
            "longitude": 77.2315,
            "country": "India",
            "admin1": "Delhi",
        }
    ]
    with patch(
        "app.routers.air_quality.search_cities",
        new=AsyncMock(return_value=mock_results),
    ):
        res = client.get("/api/air-quality/search?q=Delhi")
        assert res.status_code == 200
        data = res.json()
        assert "results" in data
        assert len(data["results"]) == 1
        assert data["results"][0]["name"] == "Delhi"


def test_user_session_profile_isolation():
    """Verify User Session A and User Session B maintain completely isolated database records."""
    headers_a = {"X-Session-ID": "session_user_alice"}
    headers_b = {"X-Session-ID": "session_user_bob"}

    # Update Alice's profile
    res_a = client.put(
        "/api/user/profile",
        json={
            "name": "Alice Green",
            "city": "London",
            "occupation": "Cyclist",
            "transport_mode": "Bicycle",
            "budget_preference": "Low-Budget",
        },
        headers=headers_a,
    )
    assert res_a.status_code == 200
    assert res_a.json()["city"] == "London"

    # Update Bob's profile
    res_b = client.put(
        "/api/user/profile",
        json={
            "name": "Bob Builder",
            "city": "New Delhi",
            "occupation": "Civil Engineer",
            "transport_mode": "Petrol Car",
            "budget_preference": "Advanced",
        },
        headers=headers_b,
    )
    assert res_b.status_code == 200
    assert res_b.json()["city"] == "New Delhi"

    # Verify Alice's profile remains strictly isolated
    fetch_a = client.get("/api/user/profile", headers=headers_a)
    assert fetch_a.status_code == 200
    assert fetch_a.json()["name"] == "Alice Green"
    assert fetch_a.json()["city"] == "London"

    # Verify Bob's profile remains strictly isolated
    fetch_b = client.get("/api/user/profile", headers=headers_b)
    assert fetch_b.status_code == 200
    assert fetch_b.json()["name"] == "Bob Builder"
    assert fetch_b.json()["city"] == "New Delhi"


def test_indoor_cadr_calculator():
    """Verify HEPA CADR calculator endpoint performs exact airflow sizing."""
    res = client.post(
        "/api/indoor/purifier-cadr-calculator",
        json={
            "room_length_ft": 14,
            "room_width_ft": 12,
            "ceiling_height_ft": 9,
            "desired_ach": 4,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["room_area_sqft"] == 168
    assert data["recommended_cadr_cfm"] > 0
    assert data["recommended_cadr_m3h"] > 0


def test_impact_calculate_endpoint():
    """Verify impact calculation endpoint calculates weekly and annual savings."""
    res = client.post(
        "/api/impact/calculate",
        json={
            "action_type": "transit_shift",
            "distance_km": 15.0,
            "trips_per_week": 5,
            "baseline_mode": "Petrol Car",
            "new_mode": "Metro / Train",
            "electricity_kwh_reduced_monthly": 10.0,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["co2_avoided_kg_per_week"] > 0
    assert data["co2_avoided_kg_per_year"] > 0
    assert "distinction_note" in data


def test_e2e_judging_journey():
    """End-to-End smoke test for the judging journey: profile -> air quality -> advice -> impact."""
    session_headers = {"X-Session-ID": "session_judge_tester"}

    # 1. Profile Setup
    res_profile = client.put(
        "/api/user/profile",
        json={
            "name": "Judge Reviewer",
            "city": "New Delhi",
            "occupation": "Working Professional",
            "transport_mode": "Petrol Car",
            "budget_preference": "Moderate",
            "vulnerable_members": "toddler, elderly grandparents",
        },
        headers=session_headers,
    )
    assert res_profile.status_code == 200

    # 2. Air Quality Telemetry
    mock_aqi = {
        "city": "New Delhi",
        "country": "India",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "timestamp": "2026-11-27T12:00:00Z",
        "pollutants": {
            "pm2_5": 95.0,
            "pm10": 160.0,
            "no2": 45.0,
            "so2": 18.0,
            "co": 600.0,
            "o3": 35.0,
            "aqi_us": 172,
            "aqi_category": "Poor / Unhealthy",
            "primary_pollutant": "PM2.5",
            "health_recommendation": "Smog conditions. Keep windows shut.",
        },
        "weather": {
            "temperature": 19.0,
            "humidity": 68.0,
            "wind_speed": 4.0,
            "wind_direction_deg": 190.0,
            "weather_condition": "Smog",
        },
        "hourly_trends": [],
        "daily_trends": [],
        "safe_window_today": {
            "recommended_time": "14:00 - 15:00",
            "expected_pm25": 70.0,
            "expected_aqi": 150,
            "is_advisable": False,
            "advice": "Keep windows closed.",
        },
        "alerts": [],
        "source": "Mock Atmospheric Sensor",
    }
    with patch(
        "app.routers.air_quality.fetch_real_air_quality",
        new=AsyncMock(return_value=mock_aqi),
    ):
        res_aqi = client.get(
            "/api/air-quality/current?lat=28.6139&lon=77.2090&city=New%20Delhi"
        )
        assert res_aqi.status_code == 200
        aqi_payload = res_aqi.json()

    # 3. Request Tailored AI Guidance
    res_chat = client.post(
        "/api/chat/message",
        json={
            "message": "Can I open the windows to ventilate the home for our toddler and grandparents today?",
            "conversation_history": [],
            "aqi_context": aqi_payload,
        },
        headers=session_headers,
    )
    assert res_chat.status_code == 200
    chat_data = res_chat.json()
    assert "reply" in chat_data
    assert "structured_explanation" in chat_data
    # Confirms window advice warns against opening under high AQI
    assert (
        "closed" in chat_data["reply"].lower()
        or "latched" in chat_data["reply"].lower()
    )

    # 4. Impact Quantification
    res_impact = client.post(
        "/api/impact/calculate",
        json={
            "action_type": "transit_shift",
            "distance_km": 12.0,
            "trips_per_week": 4,
            "baseline_mode": "Petrol Car",
            "new_mode": "Metro / Train",
        },
    )
    assert res_impact.status_code == 200
    assert res_impact.json()["co2_avoided_kg_per_week"] > 0


def test_invalid_coordinates_validation_error():
    """Verify Pydantic schema validation returns 422 on impossible coordinates."""
    res = client.put(
        "/api/user/profile",
        json={
            "name": "Bad Coords",
            "city": "Nowhere",
            "latitude": 150.0,  # Valid latitude is -90 to +90
            "longitude": 77.20,
        },
    )
    assert res.status_code == 422


def test_invalid_impact_distance_validation_error():
    """Verify input validation rejects negative or extreme distance."""
    res = client.post(
        "/api/impact/calculate",
        json={
            "action_type": "transit_shift",
            "distance_km": -5.0,  # Negative distance invalid
        },
    )
    assert res.status_code == 422


def test_community_report_sanitization_and_fuzzing():
    """Verify incident reports round coordinates to 2 decimal places and sanitize HTML."""
    res = client.post(
        "/api/community/reports",
        json={
            "city": "New Delhi",
            "location_name": "<b>Sector 5 Park</b>",
            "latitude": 28.618429,  # Should fuzz to 28.62
            "longitude": 77.209142,  # Should fuzz to 77.21
            "incident_type": "Waste burning",
            "description": "<script>alert('hack')</script>Open bonfire emitting thick black smoke",
            "severity": "High",
            "privacy_level": "Anonymous",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert "report" in data
    report = data["report"]
    assert report["latitude"] == 28.62
    assert report["longitude"] == 77.21
    assert "<script>" not in report["description"]
    assert "retention_policy" in data


def test_community_upvote_not_found():
    """Verify upvoting a non-existent report returns 404."""
    res = client.post("/api/community/reports/999999/upvote")
    assert res.status_code == 404


def test_response_timing_header_present():
    """Verify RequestTimingMiddleware attaches execution duration in milliseconds."""
    res = client.get("/")
    assert "X-Response-Time-Ms" in res.headers
    duration = float(res.headers["X-Response-Time-Ms"])
    assert duration >= 0.0
