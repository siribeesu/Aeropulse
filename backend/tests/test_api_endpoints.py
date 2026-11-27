import pytest
from fastapi.testclient import TestClient
from app.main import app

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
    assert "1; mode=block" in headers.get("X-XSS-Protection", "")
    assert "strict-origin" in headers.get("Referrer-Policy", "")

def test_air_quality_endpoint():
    """Verify /api/air-quality/current returns complete atmospheric payload."""
    res = client.get("/api/air-quality/current?lat=28.6139&lon=77.2090&city=New%20Delhi")
    assert res.status_code == 200
    data = res.json()
    assert data["city"] == "New Delhi"
    assert data["pollutants"]["aqi_us"] >= 0
    assert "hourly_trends" in data
    assert "daily_trends" in data

def test_geocoding_search():
    """Verify geocoding endpoint resolves city names to coordinates."""
    res = client.get("/api/air-quality/search?q=Delhi")
    assert res.status_code == 200
    data = res.json()
    assert "results" in data
    assert isinstance(data["results"], list)
    assert len(data["results"]) >= 1

def test_indoor_cadr_calculator():
    """Verify HEPA CADR calculator endpoint performs exact airflow sizing."""
    res = client.post("/api/indoor/purifier-cadr-calculator", json={
        "room_length_ft": 14,
        "room_width_ft": 12,
        "ceiling_height_ft": 9,
        "desired_ach": 4
    })
    assert res.status_code == 200
    data = res.json()
    assert data["room_area_sqft"] == 168
    assert data["recommended_cadr_cfm"] > 0
    assert data["recommended_cadr_m3h"] > 0

def test_impact_calculate_endpoint():
    """Verify impact calculation endpoint calculates weekly and annual savings."""
    res = client.post("/api/impact/calculate", json={
        "action_type": "transit_shift",
        "distance_km": 15.0,
        "trips_per_week": 5,
        "baseline_mode": "Petrol Car",
        "new_mode": "Metro / Train",
        "electricity_kwh_reduced_monthly": 10.0
    })
    assert res.status_code == 200
    data = res.json()
    assert data["co2_avoided_kg_per_week"] > 0
    assert data["co2_avoided_kg_per_year"] > 0
    assert "distinction_note" in data

def test_community_reports_endpoint():
    """Verify community incidents can be listed."""
    res = client.get("/api/community/reports")
    assert res.status_code == 200
    data = res.json()
    assert "reports" in data
    assert isinstance(data["reports"], list)
