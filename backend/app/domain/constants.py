"""Domain models, constants, and thresholds for air quality and atmospheric pollutants.

References:
- US EPA AQI Technical Assistance Document (40 CFR Part 58)
- WHO Global Air Quality Guidelines (2021)
- European Air Quality Index (EEA)
"""

from enum import StrEnum

from pydantic import BaseModel


class AQICategory(StrEnum):
    GOOD = "Good"
    MODERATE = "Moderate"
    POOR_SENSITIVE = "Poor (Sensitive)"
    POOR_UNHEALTHY = "Poor / Unhealthy"
    VERY_POOR = "Very Poor"
    HAZARDOUS = "Hazardous"


class AQIBreakpoint(BaseModel):
    category: AQICategory
    aqi_min: int
    aqi_max: int
    color_code: str
    health_advisory: str
    action_recommendation: str


# US EPA 6-tier AQI standard definition
AQI_TIERS: list[AQIBreakpoint] = [
    AQIBreakpoint(
        category=AQICategory.GOOD,
        aqi_min=0,
        aqi_max=50,
        color_code="#10b981",
        health_advisory="Air quality is satisfactory and poses little or no risk.",
        action_recommendation="Ideal day for all outdoor sports, running, and natural home ventilation.",
    ),
    AQIBreakpoint(
        category=AQICategory.MODERATE,
        aqi_min=51,
        aqi_max=100,
        color_code="#eab308",
        health_advisory="Air quality is acceptable. Very sensitive individuals may experience minor symptoms.",
        action_recommendation="Sensitive groups should observe symptoms; general public may continue outdoor routines.",
    ),
    AQIBreakpoint(
        category=AQICategory.POOR_SENSITIVE,
        aqi_min=101,
        aqi_max=150,
        color_code="#f97316",
        health_advisory="Members of sensitive groups may experience health effects. General public less likely affected.",
        action_recommendation="Children, elderly, and asthmatics should reduce prolonged outdoor exertion.",
    ),
    AQIBreakpoint(
        category=AQICategory.POOR_UNHEALTHY,
        aqi_min=151,
        aqi_max=200,
        color_code="#ef4444",
        health_advisory="Some members of the general public may experience health effects; sensitive groups more serious.",
        action_recommendation="Wear an N95/FFP2 mask outdoors; close windows during commute peak hours; operate air purifiers.",
    ),
    AQIBreakpoint(
        category=AQICategory.VERY_POOR,
        aqi_min=201,
        aqi_max=300,
        color_code="#a855f7",
        health_advisory="Health alert: The risk of health effects is increased for everyone.",
        action_recommendation="Avoid outdoor cardio exercise; seal windows and run indoor air purifiers at high CADR.",
    ),
    AQIBreakpoint(
        category=AQICategory.HAZARDOUS,
        aqi_min=301,
        aqi_max=500,
        color_code="#881337",
        health_advisory="Health warning of emergency conditions: Everyone is more likely to be affected.",
        action_recommendation="Remain indoors with doors/windows sealed; run HEPA filtration; consult healthcare providers if respiratory symptoms occur.",
    ),
]

# WHO 2021 Guideline 24-hour mean exposure limits (in µg/m³)
WHO_2021_GUIDELINES = {
    "pm2_5": 15.0,  # µg/m³ 24h
    "pm10": 45.0,   # µg/m³ 24h
    "no2": 25.0,    # µg/m³ 24h
    "so2": 40.0,    # µg/m³ 24h
    "o3": 100.0,    # µg/m³ 8h peak
    "co": 4.0,      # mg/m³ 24h
}

# Coordinate boundaries
MIN_LATITUDE = -90.0
MAX_LATITUDE = 90.0
MIN_LONGITUDE = -180.0
MAX_LONGITUDE = 180.0


def get_aqi_breakpoint(aqi: int) -> AQIBreakpoint:
    """Find matching US EPA breakpoint for an AQI integer."""
    aqi_clamped = max(0, min(500, aqi))
    for bp in AQI_TIERS:
        if bp.aqi_min <= aqi_clamped <= bp.aqi_max:
            return bp
    return AQI_TIERS[-1]
