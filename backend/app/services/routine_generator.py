from datetime import datetime
from typing import Any


def generate_smart_daily_routine(
    aqi_data: dict[str, Any], user_profile: dict[str, Any]
) -> dict[str, Any]:
    city = aqi_data.get("city", "Your City")
    pollutants = aqi_data.get("pollutants", {})
    aqi = pollutants.get("aqi_us", 140)
    category = pollutants.get("aqi_category", "Poor / Unhealthy")
    pm25 = pollutants.get("pm2_5", 55.0)

    occupation = user_profile.get("occupation", "Working Professional")
    transport = user_profile.get("transport_mode", "Petrol/Diesel Car")
    vulnerable = user_profile.get("vulnerable_members", "children,elderly")
    budget = user_profile.get("budget_preference", "Moderate")

    # Morning Logic
    if aqi > 180:
        morning_title = "Morning Air Quarantine & Indoor Activation"
        morning_advisable = False
        morning_time = "Indoor only (06:00 - 08:30)"
        morning_rec = (
            f"High winter smog layer present in {city} (AQI: {aqi}). Surface temperature inversion traps heavy exhaust particles near ground level. "
            f"Cancel outdoor runs or walks. Perform morning stretches or yoga indoors. Keep windows and balcony doors sealed. "
            f"Run bedroom/living room air purifier on high speed for 30 minutes after waking."
        )
        morning_tier = "High Alert"
        morning_eco = (
            "Eliminate short vehicle cold-starts; batch morning travel if necessary."
        )
    elif aqi > 100:
        morning_title = "Cautious Morning Routine"
        morning_advisable = False
        morning_time = "07:30 - 09:00 (Low exertion)"
        morning_rec = (
            f"Moderate particulate haze (AQI: {aqi}). Light walking is acceptable for healthy adults, but sensitive groups ({vulnerable}) "
            f"should remain indoors. Wear an N95 mask if walking near main thoroughfares. Postpone window airing until solar heating picks up."
        )
        morning_tier = "Moderate Caution"
        morning_eco = (
            "Walk or cycle short neighborhood distances (< 1 km) instead of driving."
        )
    else:
        morning_title = "Fresh Air Morning Recreation"
        morning_advisable = True
        morning_time = "06:30 - 08:00 (Optimal)"
        morning_rec = (
            f"Air is crisp and clean (AQI: {aqi}, PM2.5: {pm25} µg/m³). Great window for outdoor jogging, calisthenics, or cycling. "
            f"Open windows for 20 minutes across opposite rooms to flush overnight indoor CO2 buildup."
        )
        morning_tier = "Safe / Optimal"
        morning_eco = "Commute via bicycle or walking to enjoy clean air and zero tailpipe emissions."

    # Afternoon Logic
    if aqi > 150:
        afternoon_title = "Shielded Midday & Solar Dispersion Window"
        afternoon_advisable = False
        afternoon_time = "13:30 - 15:30 (Best relative window)"
        afternoon_rec = (
            f"Solar convection temporarily dilutes surface PM2.5 during the afternoon. If {occupation} duties require outdoor transit, "
            f"use this window. Keep vehicle ventilation on internal recirculation mode. In office or study rooms, close blinds to regulate temperature."
        )
        afternoon_tier = "Restricted"
        afternoon_eco = "Switch to public transit or carpooling for return commute; avoid peak traffic jams."
    else:
        afternoon_title = "Productive Afternoon & Natural Light"
        afternoon_advisable = True
        afternoon_time = "12:00 - 16:00"
        afternoon_rec = (
            "Favorable atmospheric dispersion. Ideal time to run outdoor errands or take a post-lunch stroll. "
            "Natural cross-ventilation in home or workspace is safe."
        )
        afternoon_tier = "Safe"
        afternoon_eco = (
            "Maximize natural daylighting to reduce electric illumination consumption."
        )

    # Evening Logic
    if aqi > 180:
        evening_title = "Peak Rush-Hour Protection & Clean Cooking"
        evening_advisable = False
        evening_time = "17:30 - 20:30 (High Peak Smog)"
        evening_rec = (
            "Evening commute traffic and dropping temperatures recreate thermal inversion. Avoid outdoor parks or markets. "
            "When cooking dinner, operate the kitchen exhaust fan on maximum and use lids on pans to contain aerosolized cooking oils. "
            "Avoid burning decorative candles, incense sticks, or mosquito coils."
        )
        evening_tier = "High Alert"
        evening_eco = "Batch meal preparation and use induction or microwave to reduce open combustion."
    elif aqi > 100:
        evening_title = "Moderate Evening Transition"
        evening_advisable = False
        evening_time = "18:00 - 19:30"
        evening_rec = (
            f"Particulates begin rising as traffic intensifies (AQI: {aqi}). Finish outdoor tasks early. "
            f"Ensure kitchen door is closed during frying or sautéing to prevent soot from settling on bedroom fabrics."
        )
        evening_tier = "Moderate Caution"
        evening_eco = "Take the Metro or express transit home instead of sitting in single-occupant car queues."
    else:
        evening_title = "Pleasant Evening Recreation"
        evening_advisable = True
        evening_time = "17:30 - 19:30"
        evening_rec = (
            "Clean ambient evening air. Suitable for family walks, children's outdoor playground time, and sports. "
            "Ensure balanced kitchen ventilation when preparing dinner."
        )
        evening_tier = "Safe"
        evening_eco = (
            "Support local neighborhood shops on foot to cut motorized grocery trips."
        )

    # Night Logic
    night_title = "Restorative Bedroom Air & Allergen Shield"
    night_advisable = False
    night_time = "21:30 - 06:00"
    if aqi > 150:
        night_rec = (
            "Nighttime temperature dips trap fine particles near ground level. Seal bedroom windows and use a draft-stopper under the door. "
            "Wipe hard bedroom surfaces with a damp microfiber cloth to pick up settled fine dust without sweeping it back into the air. "
            "Set your HEPA purifier on whisper/sleep mode 1-2 meters away from the bed headboard."
        )
        night_tier = "High Indoor Filtration"
    else:
        night_rec = (
            "Ambient conditions are stable. Ensure bedroom temperature is between 18-21°C and humidity at 45-55% for optimal airway mucosal recovery. "
            "Run purifier on eco mode or keep a bedroom window cracked if outdoor AQI remains below 50."
        )
        night_tier = "Standard Clean Sleeping"
    night_eco = "Enable sleep timers on air purifiers and climate control to prevent idle electrical draw."

    # Personalized Notes
    notes = [
        f"Customized for {occupation} residing in {city} with {budget} budget preference.",
        f"Vulnerable consideration applied: special caution for {vulnerable}.",
        f"Current primary transport mode analyzed: {transport}.",
    ]

    return {
        "date": datetime.utcnow().strftime("%Y-%m-%d"),
        "city": city,
        "aqi": aqi,
        "aqi_category": category,
        "morning": {
            "title": morning_title,
            "recommendation": morning_rec,
            "outdoor_advisable": morning_advisable,
            "best_time": morning_time,
            "protection_tier": morning_tier,
            "eco_tip": morning_eco,
        },
        "afternoon": {
            "title": afternoon_title,
            "recommendation": afternoon_rec,
            "outdoor_advisable": afternoon_advisable,
            "best_time": afternoon_time,
            "protection_tier": afternoon_tier,
            "eco_tip": afternoon_eco,
        },
        "evening": {
            "title": evening_title,
            "recommendation": evening_rec,
            "outdoor_advisable": evening_advisable,
            "best_time": evening_time,
            "protection_tier": evening_tier,
            "eco_tip": evening_eco,
        },
        "night": {
            "title": night_title,
            "recommendation": night_rec,
            "outdoor_advisable": night_advisable,
            "best_time": night_time,
            "protection_tier": night_tier,
            "eco_tip": night_eco,
        },
        "personalized_notes": notes,
    }
