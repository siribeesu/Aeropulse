import pytest
from app.services.routine_generator import generate_smart_daily_routine

def test_routine_generator_severe_smog():
    """Verify routine generator mandates indoor quarantine and mask defense when AQI > 180."""
    aqi_data = {
        "city": "New Delhi",
        "pollutants": {
            "aqi_us": 240,
            "aqi_category": "Very Poor",
            "pm2_5": 92.0
        }
    }
    user_profile = {
        "occupation": "Working Professional",
        "transport_mode": "Metro / Train",
        "vulnerable_members": "children"
    }

    routine = generate_smart_daily_routine(aqi_data, user_profile)

    assert routine["city"] == "New Delhi"
    assert routine["aqi"] == 240
    assert "morning" in routine
    assert "afternoon" in routine
    assert "evening" in routine
    assert "night" in routine

    # Under 240 AQI, outdoor morning running must not be advisable
    assert routine["morning"]["outdoor_advisable"] is False
    assert "indoor" in routine["morning"]["recommendation"].lower()
    assert routine["morning"]["protection_tier"] == "High Alert"

def test_routine_generator_clean_air():
    """Verify clean air unlocks outdoor morning recreation."""
    aqi_data = {
        "city": "Stockholm",
        "pollutants": {
            "aqi_us": 25,
            "aqi_category": "Good",
            "pm2_5": 5.0
        }
    }
    routine = generate_smart_daily_routine(aqi_data, {"occupation": "Student"})
    assert routine["morning"]["outdoor_advisable"] is True
    assert "Fresh Air" in routine["morning"]["title"]
