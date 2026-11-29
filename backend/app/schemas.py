from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class UserProfileBase(BaseModel):
    name: str = Field(default="Resident", max_length=100)
    city: str = Field(default="New Delhi", max_length=100)
    latitude: float = Field(default=28.6139, ge=-90.0, le=90.0)
    longitude: float = Field(default=77.2090, ge=-180.0, le=180.0)
    age_group: str = Field(default="26-40", max_length=50)
    occupation: str = Field(default="Working Professional", max_length=100)
    transport_mode: str = Field(default="Petrol/Diesel Car", max_length=100)
    typical_outdoor_activity: str = Field(default="Daily Commute", max_length=100)
    household_type: str = Field(default="Apartment close to main road", max_length=100)
    budget_preference: str = Field(default="Moderate", max_length=50)
    vulnerable_members: str = Field(default="children,elderly", max_length=200)
    main_concerns: str = Field(
        default="Winter smog, child respiratory safety, indoor air", max_length=300
    )


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileOut(UserProfileBase):
    id: str
    model_config = ConfigDict(from_attributes=True)


class AirPollutantData(BaseModel):
    pm2_5: float = Field(..., ge=0.0)
    pm10: float = Field(..., ge=0.0)
    no2: float = Field(..., ge=0.0)
    so2: float = Field(..., ge=0.0)
    co: float = Field(..., ge=0.0)
    o3: float = Field(..., ge=0.0)
    aqi_us: int = Field(..., ge=0, le=1000)
    aqi_category: str
    primary_pollutant: str
    health_recommendation: str


class WeatherData(BaseModel):
    temperature: float
    humidity: float = Field(..., ge=0.0, le=100.0)
    wind_speed: float = Field(..., ge=0.0)
    weather_condition: str
    wind_direction_deg: float | None = Field(default=0.0, ge=0.0, le=360.0)


class HourlyTrend(BaseModel):
    time: str
    aqi_us: int
    pm2_5: float
    pm10: float
    safe_for_ventilation: bool


class DailyTrend(BaseModel):
    date: str
    day_name: str
    avg_aqi: int
    category: str
    max_pm2_5: float


class AirQualityResponse(BaseModel):
    city: str
    country: str | None = ""
    latitude: float
    longitude: float
    timestamp: str
    pollutants: AirPollutantData
    weather: WeatherData
    hourly_trends: list[HourlyTrend]
    daily_trends: list[DailyTrend]
    safe_window_today: dict[str, Any]
    alerts: list[dict[str, Any]]
    source: str
    is_live_sensor: bool = True
    confidence_note: str | None = None


class ChatMessageItem(BaseModel):
    role: str = Field(..., pattern=r"^(user|assistant|system)$")
    content: str = Field(..., max_length=3000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    conversation_history: list[ChatMessageItem] | None = Field(default_factory=list)
    aqi_context: dict[str, Any] | None = None
    user_profile: dict[str, Any] | None = None


class ChatResponse(BaseModel):
    reply: str
    structured_explanation: dict[str, str] | None = None
    suggested_followups: list[str] | None = Field(default_factory=list)
    medical_disclaimer: str
    grounding_metadata: dict[str, Any] | None = None


class RoutineRequest(BaseModel):
    city: str = Field(default="New Delhi", max_length=100)
    latitude: float = Field(default=28.6139, ge=-90.0, le=90.0)
    longitude: float = Field(default=77.2090, ge=-180.0, le=180.0)
    user_profile: dict[str, Any] | None = None


class ImpactCalculateRequest(BaseModel):
    action_type: str = Field(default="transit_shift", max_length=50)
    distance_km: float = Field(..., ge=0.1, le=500.0)
    trips_per_week: int = Field(default=5, ge=1, le=14)
    baseline_mode: str = Field(default="Petrol Car", max_length=50)
    new_mode: str = Field(default="Metro / Train", max_length=50)
    electricity_kwh_reduced_monthly: float = Field(default=0.0, ge=0.0, le=10000.0)


class ImpactCalculationResult(BaseModel):
    co2_avoided_kg_per_week: float
    co2_avoided_kg_per_year: float
    fuel_saved_liters_per_year: float
    money_saved_per_year: float
    distance_covered_sustainably_weekly: float
    personal_sustainability_score: int
    equivalent_trees_planted: float
    emission_factors_used: dict[str, str]
    distinction_note: str


class ImpactLogCreate(BaseModel):
    action_type: str = Field(..., max_length=50)
    distance_km: float = Field(default=0.0, ge=0.0, le=1000.0)
    baseline_mode: str = Field(default="Petrol Car", max_length=50)
    new_mode: str = Field(default="Metro/Bus", max_length=50)
    electricity_kwh_reduced: float = Field(default=0.0, ge=0.0)
    notes: str | None = Field(default="", max_length=300)


class CommunityReportCreate(BaseModel):
    city: str = Field(..., max_length=100)
    location_name: str = Field(..., min_length=2, max_length=150)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    incident_type: str = Field(..., max_length=100)
    description: str = Field(..., min_length=5, max_length=500)
    severity: str = Field(default="Moderate", max_length=50)
    privacy_level: str = Field(default="Anonymous", max_length=50)
    image_url: str | None = Field(default="", max_length=500)
    website_url_hp: str | None = Field(default="", max_length=200)


class CommunityReportOut(CommunityReportCreate):
    id: int
    user_id: str
    upvotes: int
    status: str
    created_at: Any
    model_config = ConfigDict(from_attributes=True)


class RoutineGenerateRequest(BaseModel):
    city: str = Field(..., max_length=100)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    user_profile: dict[str, Any] | None = None


class UserRegister(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str | None = Field(default="", max_length=100)
    role: str | None = Field(default="user", max_length=50)


class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    created_at: Any
    model_config = ConfigDict(from_attributes=True)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ReportStatusUpdate(BaseModel):
    status: str = Field(
        ..., pattern=r"^(pending|verified|rejected|archived|Investigating|Resolved)$"
    )
    reason: str | None = Field(default="", max_length=300)


class ReportAuditOut(BaseModel):
    id: int
    report_id: int
    changed_by: str
    old_status: str
    new_status: str
    reason: str
    created_at: Any
    model_config = ConfigDict(from_attributes=True)


class DailyRoutineResponse(BaseModel):
    date: str
    city: str
    aqi: int
    aqi_category: str
    morning: dict[str, Any]
    afternoon: dict[str, Any]
    evening: dict[str, Any]
    night: dict[str, Any]
    personalized_notes: list[str] = Field(default_factory=list)
