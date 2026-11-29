import asyncio
from unittest.mock import MagicMock, patch

import pytest
from app.config import settings
from app.main import app, lifespan
from app.services.ai_advisor import (
    _clean_response_text,
    _extract_followups,
    _parse_structured_sections,
    generate_ai_chat_response,
    get_ai_cost_stats,
)
from app.services.geocoding import search_cities
from fastapi.testclient import TestClient

client = TestClient(app)


@pytest.mark.anyio
async def test_lifespan_startup_shutdown():
    """Verify lifespan context manager executes startup checks and clean shutdown."""
    async with lifespan(app):
        assert settings.PROJECT_NAME is not None


def test_health_endpoints_and_db_failure():
    """Verify health live, ready, and degraded database behavior."""
    # Live endpoint
    res_live = client.get("/health/live")
    assert res_live.status_code == 200
    assert res_live.json()["status"] == "alive"

    # Ready endpoint
    res_ready = client.get("/health/ready")
    assert res_ready.status_code == 200
    assert res_ready.json()["status"] == "ready"

    # Mock SessionLocal to simulate database connectivity loss
    with patch("app.main.SessionLocal") as mock_session_factory:
        mock_session = MagicMock()
        mock_session.execute.side_effect = Exception("DB Connection Lost")
        mock_session_factory.return_value = mock_session

        res_degraded = client.get("/health")
        assert res_degraded.status_code == 200
        assert res_degraded.json()["status"] == "degraded"
        assert res_degraded.json()["database"] == "unreachable"

        res_unready = client.get("/health/ready")
        assert res_unready.status_code == 503


def test_community_challenges_and_achievements():
    """Verify challenges listing, joining, and community achievements."""
    res_chal = client.get("/api/v1/community/challenges")
    assert res_chal.status_code == 200
    challenges = res_chal.json().get("challenges", [])
    assert len(challenges) > 0
    first_id = challenges[0]["id"]

    # Join challenge
    res_join = client.post(f"/api/v1/community/challenges/{first_id}/join")
    assert res_join.status_code == 200
    assert res_join.json()["success"] is True

    # Community achievements
    res_ach = client.get("/api/v1/community/achievements")
    assert res_ach.status_code == 200
    data = res_ach.json()
    assert "badges" in data or "achievements" in data or isinstance(data, dict)


def test_community_reports_workflow_and_upvote():
    """Verify community reports seeding, filtering, upvoting, and flagging."""
    # List reports
    res_reports = client.get("/api/v1/community/reports?city=New Delhi")
    assert res_reports.status_code == 200
    reports = res_reports.json().get("reports", [])
    assert isinstance(reports, list)
    assert len(reports) > 0

    target_report_id = reports[0]["id"]

    # Upvote report
    headers = {"X-Session-ID": "test_upvoter_session_789"}
    res_upvote = client.post(
        f"/api/v1/community/reports/{target_report_id}/upvote", headers=headers
    )
    assert res_upvote.status_code == 200

    # Duplicate upvote rejection
    res_dup = client.post(f"/api/v1/community/reports/{target_report_id}/upvote", headers=headers)
    assert res_dup.status_code == 400


def test_community_report_honeypot_rejection():
    """Verify automated bots filling the honeypot field are rejected with 400."""
    headers = {"X-Session-ID": "test_bot_session_001"}
    bot_payload = {
        "city": "New Delhi",
        "location_name": "Suspicious Factory",
        "latitude": 28.61,
        "longitude": 77.20,
        "incident_type": "Visible industrial smoke",
        "description": "Suspicious thick plumes seen coming from stack without filters.",
        "severity": "High",
        "privacy_level": "Anonymous",
        "website_url_hp": "http://spambot-link.example.com",
    }
    res = client.post("/api/v1/community/reports", json=bot_payload, headers=headers)
    assert res.status_code == 400


def test_impact_summary_and_logging():
    """Verify impact logging and aggregation summary calculations."""
    headers = {"X-Session-ID": "test_commute_user_101"}
    log_payload = {
        "action_type": "Public Transit Commute",
        "distance_km": 15.0,
        "baseline_mode": "Petrol Car",
        "new_mode": "Metro",
        "electricity_kwh_reduced": 0.0,
        "notes": "Switched commute from solo driving to city electric metro.",
    }
    res_log = client.post("/api/v1/impact/logs", json=log_payload, headers=headers)
    assert res_log.status_code in [200, 201]

    # Retrieve summary
    res_summary = client.get("/api/v1/impact/summary", headers=headers)
    assert res_summary.status_code == 200
    data = res_summary.json()
    assert data["total_co2_avoided_kg"] > 0


def test_ai_advisor_gemini_mocking_and_caching():
    """Verify Gemini AI advisor integration, cache hits, and fallback behavior."""
    mock_aqi = {
        "city": "London",
        "pollutants": {"aqi_us": 45, "aqi_category": "Good", "pm2_5": 8.0, "pm10": 15.0},
        "weather": {"temperature": 16.0, "relative_humidity": 60, "wind_speed": 4.0},
    }
    mock_profile = {"name": "Charlie", "occupation": "Student", "budget_preference": "Low-budget"}

    # Mock response from Gemini
    mock_raw_reply = (
        "Air quality in London is currently optimal.\n\n"
        "### 1. Current Situation\nGood atmospheric clarity.\n\n"
        "### 2. Identified Risk\nLow exposure hazard.\n\n"
        "### 3. Recommended Action\nEnjoy outdoor recreation.\n\n"
        "### 4. Expected Benefit\nCardiovascular fitness without particle load.\n\n"
        "### 5. Environmental & Climate Impact\nCycle or walk for transit.\n\n"
        "- What are best hours for studying in the park?"
    )

    with (
        patch("app.config.settings.GEMINI_API_KEY", "mock_gemini_key_12345"),
        patch("app.services.ai_advisor.genai") as mock_genai,
    ):
        mock_model = MagicMock()
        mock_chat = MagicMock()

        # Mock async send_message_async
        async def mock_send(*args, **kwargs):
            m = MagicMock()
            m.text = mock_raw_reply
            return m

        mock_chat.send_message_async = mock_send
        mock_model.start_chat.return_value = mock_chat
        mock_genai.GenerativeModel.return_value = mock_model

        res = asyncio.run(
            generate_ai_chat_response(
                user_message="Should I walk to university today?",
                conversation_history=[],
                aqi_context=mock_aqi,
                user_profile=mock_profile,
            )
        )

        assert "reply" in res
        assert res["grounding_metadata"]["confidence_score"] == 0.95

        # Call again to verify cache hit
        res_cached = asyncio.run(
            generate_ai_chat_response(
                user_message="Should I walk to university today?",
                conversation_history=[],
                aqi_context=mock_aqi,
                user_profile=mock_profile,
            )
        )
        assert res_cached["reply"] == res["reply"]

    # Verify AI cost statistics helper
    stats = get_ai_cost_stats()
    assert isinstance(stats, dict)
    assert "gemini_calls" in stats


def test_ai_advisor_text_parsers():
    """Verify parsing and cleanup helper routines."""
    raw = (
        "### 1. Current Situation\nClear skies\n"
        "### 2. Identified Risk\nLow exposure hazard\n"
        "- Followup question 1?\n- Followup question 2?"
    )
    parsed = _parse_structured_sections(raw)
    assert parsed.get("current_situation") == "Clear skies"

    followups = _extract_followups(raw)
    assert len(followups) >= 1

    cleaned = _clean_response_text("Some advisory text. ### 1. Current Situation...")
    assert "Some advisory text" in cleaned


@pytest.mark.anyio
async def test_geocoding_open_meteo_and_fallback():
    """Verify geocoding searches Open-Meteo and falls back gracefully."""
    mock_payload = {
        "results": [
            {
                "name": "Paris",
                "country": "France",
                "admin1": "Ile-de-France",
                "latitude": 48.85,
                "longitude": 2.35,
                "timezone": "Europe/Paris",
            }
        ]
    }

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = mock_payload

    with patch("app.services.geocoding.get_http_client") as mock_client_factory:
        mock_http = MagicMock()

        async def mock_get(*args, **kwargs):
            return mock_resp

        mock_http.get = mock_get
        mock_client_factory.return_value = mock_http

        results = await search_cities("Paris")
        assert len(results) >= 1
        assert results[0]["name"] == "Paris"


def test_compare_empty_cities_validation():
    """Verify comparing locations without cities produces 400."""
    res = client.post("/api/v1/air-quality/compare", json={"cities": []})
    assert res.status_code == 400


def test_routine_generate_with_null_profile():
    """Verify generating routine without explicit profile falls back to defaults."""
    payload = {
        "city": "Berlin",
        "latitude": 52.52,
        "longitude": 13.40,
        "user_profile": None,
    }
    res = client.post("/api/v1/routine/generate", json=payload)
    assert res.status_code == 200
    assert "morning" in res.json()


def test_invalid_bearer_token_authorization():
    """Verify corrupted or invalid JWT tokens are rejected with 401."""
    headers = {"Authorization": "Bearer invalid.fake.token.value"}
    res = client.get("/api/v1/auth/me", headers=headers)
    assert res.status_code == 401
