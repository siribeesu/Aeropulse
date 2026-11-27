from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict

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
    main_concerns: str = Field(default="Winter smog, child respiratory safety, indoor air", max_length=300)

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
    wind_direction_deg: Optional[float] = Field(default=0.0, ge=0.0, le=360.0)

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
    country: Optional[str] = ""
    latitude: float
    longitude: float
    timestamp: str
    pollutants: AirPollutantData
    weather: WeatherData
    hourly_trends: List[HourlyTrend]
    daily_trends: List[DailyTrend]
    safe_window_today: Dict[str, Any]
    alerts: List[Dict[str, Any]]
    source: str
    is_live_sensor: bool = True
    confidence_note: Optional[str] = None

class ChatMessageItem(BaseModel):
    role: str = Field(..., pattern=r'^(user|assistant|system)$')
    content: str = Field(..., max_length=3000)

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    conversation_history: Optional[List[ChatMessageItem]] = Field(default_factory=list)
    aqi_context: Optional[Dict[str, Any]] = None
    user_profile: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    reply: str
    structured_explanation: Optional[Dict[str, str]] = None
    suggested_followups: Optional[List[str]] = Field(default_factory=list)
    medical_disclaimer: str

class RoutineRequest(BaseModel):
    city: str = Field(default="New Delhi", max_length=100)
    latitude: float = Field(default=28.6139, ge=-90.0, le=90.0)
    longitude: float = Field(default=77.2090, ge=-180.0, le=180.0)
    user_profile: Optional[Dict[str, Any]] = None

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
    emission_factors_used: Dict[str, str]
    distinction_note: str

class ImpactLogCreate(BaseModel):
    action_type: str = Field(..., max_length=50)
    distance_km: float = Field(default=0.0, ge=0.0, le=1000.0)
    baseline_mode: str = Field(default="Petrol Car", max_length=50)
    new_mode: str = Field(default="Metro/Bus", max_length=50)
    electricity_kwh_reduced: float = Field(default=0.0, ge=0.0)
    notes: Optional[str] = Field(default="", max_length=300)

class CommunityReportCreate(BaseModel):
    city: str = Field(..., max_length=100)
    location_name: str = Field(..., min_length=2, max_length=150)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    incident_type: str = Field(..., max_length=100)
    description: str = Field(..., min_length=5, max_length=500)
    severity: str = Field(default="Moderate", max_length=50)
    privacy_level: str = Field(default="Anonymous", max_length=50)
    image_url: Optional[str] = Field(default="", max_length=500)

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
    user_profile: Optional[Dict[str, Any]] = None

class DailyRoutineResponse(BaseModel):
    date: str
    city: str
    aqi: int
    aqi_category: str
    morning: Dict[str, Any]
    afternoon: Dict[str, Any]
    evening: Dict[str, Any]
    night: Dict[str, Any]
    personalized_notes: List[str] = Field(default_factory=list)

