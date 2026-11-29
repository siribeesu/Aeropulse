import asyncio

from app.services.ai_advisor import generate_ai_chat_response


def test_ai_advisor_five_point_structure():
    """Verify advisor outputs the 5 mandatory structured explanation fields."""
    mock_aqi = {
        "city": "New Delhi",
        "pollutants": {
            "aqi_us": 220,
            "aqi_category": "Very Poor",
            "pm2_5": 85.0,
            "pm10": 110.0,
        },
        "weather": {
            "temperature": 19.5,
            "relative_humidity": 72,
            "wind_speed": 1.5,
            "weather_description": "Smog",
        },
    }
    mock_profile = {
        "name": "Alex",
        "occupation": "Working Professional",
        "budget_preference": "Moderate",
    }

    res = asyncio.run(
        generate_ai_chat_response(
            user_message="Is it safe to go jogging outside today?",
            conversation_history=[],
            aqi_context=mock_aqi,
            user_profile=mock_profile,
        )
    )

    assert "reply" in res
    assert "structured_explanation" in res
    assert "suggested_followups" in res

    se = res["structured_explanation"]
    assert se.get("current_situation")
    assert se.get("identified_risk")
    assert se.get("recommended_action")
    assert se.get("expected_benefit")
    assert se.get("environmental_impact")

    # Verify suggested followups exist
    assert len(res["suggested_followups"]) >= 1


def test_ai_advisor_input_sanitization():
    """Verify malicious script tags and excessive characters are safely sanitized."""
    malicious_prompt = "<script>alert('xss')</script>Can I open my windows today?"
    res = asyncio.run(
        generate_ai_chat_response(
            user_message=malicious_prompt,
            conversation_history=[],
            aqi_context={
                "city": "London",
                "pollutants": {"aqi_us": 45, "aqi_category": "Good", "pm2_5": 12.0},
            },
            user_profile={},
        )
    )
    assert "<script>" not in res["reply"]
