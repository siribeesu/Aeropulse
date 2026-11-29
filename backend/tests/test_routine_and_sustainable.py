from unittest.mock import AsyncMock, patch

from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_sustainable_recommendations_filtering():
    """Verify sustainable lifestyle recommendations filter correctly by category and budget."""
    # Test all
    res_all = client.get("/api/sustainable/recommendations")
    assert res_all.status_code == 200
    all_practices = res_all.json()["practices"]
    assert len(all_practices) >= 6

    # Test category filter
    res_mobility = client.get("/api/sustainable/recommendations?category=Mobility")
    assert res_mobility.status_code == 200
    for p in res_mobility.json()["practices"]:
        assert p["category"].lower() == "mobility"

    # Test budget filter
    res_free = client.get("/api/sustainable/recommendations?budget=Free")
    assert res_free.status_code == 200
    for p in res_free.json()["practices"]:
        assert "free" in p["budget_level"].lower()


@patch(
    "app.routers.routine.fetch_real_air_quality",
    new_callable=AsyncMock,
)
def test_routine_generate_and_saved_flow(mock_fetch_aq):
    """Test generating a smart daily routine and fetching saved routines."""
    mock_fetch_aq.return_value = {
        "city": "TestCity",
        "pollutants": {
            "aqi_us": 165,
            "aqi_category": "Unhealthy",
            "pm2_5": 82.5,
            "pm10": 130.0,
            "no2": 45.0,
            "so2": 15.0,
            "co": 1200.0,
            "o3": 35.0,
            "primary_pollutant": "PM2.5",
            "health_recommendation": "Wear N95 masks outdoors.",
        },
        "weather": {
            "temperature": 18.0,
            "humidity": 65,
            "wind_speed": 6.2,
            "wind_direction_deg": 180,
            "weather_condition": "Haze",
        },
        "hourly_trends": [],
        "daily_trends": [],
        "safe_window_today": {
            "recommended_time": "13:00 - 15:00",
            "expected_pm25": 40.0,
            "expected_aqi": 95,
            "is_advisable": True,
            "advice": "Midday ventilation is feasible.",
        },
    }

    session_headers = {"X-Session-ID": "test_session_user_456"}

    # Generate routine
    payload = {
        "city": "TestCity",
        "latitude": 28.6139,
        "longitude": 77.2090,
        "user_profile": {
            "city": "TestCity",
            "occupation": "School Teacher",
            "transport_mode": "Metro",
            "household_type": "Apartment",
            "budget_preference": "Moderate",
            "vulnerable_members": "children",
            "main_concerns": "Winter smog",
        },
    }
    res = client.post("/api/routine/generate", json=payload, headers=session_headers)
    assert res.status_code == 200
    routine = res.json()
    assert routine["city"] == "TestCity"
    assert "morning" in routine
    assert "afternoon" in routine
    assert "evening" in routine
    assert "night" in routine

    # Check saved routines with same session
    saved_res = client.get("/api/routine/saved", headers=session_headers)
    assert saved_res.status_code == 200
    saved_list = saved_res.json()["saved_routines"]
    assert len(saved_list) >= 1
    created_id = saved_list[0]["id"]

    # Delete with unauthorized different session returns 403 Forbidden
    other_headers = {"X-Session-ID": "different_unauthorized_user_789"}
    del_forbidden = client.delete(f"/api/routine/saved/{created_id}", headers=other_headers)
    assert del_forbidden.status_code == 403

    # Delete with owner session succeeds
    del_res = client.delete(f"/api/routine/saved/{created_id}", headers=session_headers)
    assert del_res.status_code == 200
    assert del_res.json()["status"] == "deleted"

    # Delete non-existent routine returns 404
    del_404 = client.delete("/api/routine/saved/999999", headers=session_headers)
    assert del_404.status_code == 404


def test_pagination_on_reports_and_impact():
    """Verify limit and offset query parameters work on /community/reports and /impact/logs."""
    rep_res = client.get("/api/community/reports?limit=5&offset=0")
    assert rep_res.status_code == 200
    assert "reports" in rep_res.json()
    assert len(rep_res.json()["reports"]) <= 5

    logs_res = client.get("/api/impact/logs?limit=5&offset=0")
    assert logs_res.status_code == 200
    assert "logs" in logs_res.json()
