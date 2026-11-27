from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class UserProfileBase(BaseModel):
    name: str = "Resident"
    city: str = "New Delhi"
    latitude: float = 28.6139
    longitude: float = 77.2090
    age_group: str = "26-40"
    occupation: str = "Working Professional"
    transport_mode: str = "Petrol/Diesel Car"
    typical_outdoor_activity: str = "Daily Commute"
    household_type: str = "Apartment close to main road"
    budget_preference: str = "Moderate"
    vulnerable_members: str = "children,elderly"
    main_concerns: str = "Winter smog, child respiratory safety, indoor air"
    api_key_override: Optional[str] = ""

class UserProfileCreate(UserProfileBase):
    pass

class UserProfileOut(UserProfileBase):
    id: str
    class Config:
        from_attributes = True

class AirPollutantData(BaseModel):
    pm2_5: float
    pm10: float
    no2: float
    so2: float
    co: float
    o3: float
    aqi_us: int
    aqi_category: str
    primary_pollutant: str
    health_recommendation: str

class WeatherData(BaseModel):
    temperature: float
    humidity: float
    wind_speed: float
    weather_condition: str
    wind_direction_deg: Optional[float] = 0.0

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
    source: str = "Open-Meteo Global Air Quality API (Real-time)"

class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str
    timestamp: Optional[str] = None
    structured_data: Optional[Dict[str, Any]] = None

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessage]] = []
    location: Optional[Dict[str, Any]] = None
    aqi_context: Optional[Dict[str, Any]] = None
    user_profile: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    reply: str
    structured_explanation: Optional[Dict[str, str]] = None  # current_situation, identified_risk, recommended_action, expected_benefit, environmental_impact
    suggested_followups: List[str] = []
    medical_disclaimer: str = "Notice: This assistant provides environmental precautions, not medical diagnoses. For severe breathing difficulty, wheezing, or chest tightness, seek immediate medical consultation."

class RoutineGenerateRequest(BaseModel):
    city: str
    latitude: float
    longitude: float
    user_profile: Optional[Dict[str, Any]] = None
    date: Optional[str] = None

class RoutineItem(BaseModel):
    title: str
    recommendation: str
    outdoor_advisable: bool
    best_time: str
    protection_tier: str
    eco_tip: str

class DailyRoutineResponse(BaseModel):
    date: str
    city: str
    aqi: int
    aqi_category: str
    morning: RoutineItem
    afternoon: RoutineItem
    evening: RoutineItem
    night: RoutineItem
    personalized_notes: List[str]

class ImpactCalculateRequest(BaseModel):
    action_type: str # public_transit, carpool, cycling, avoided_trip, energy_saving
    distance_km: float
    trips_per_week: Optional[int] = 5
    baseline_mode: Optional[str] = "Petrol Car" # Petrol Car, Diesel Car, Two-Wheeler, Single Driver
    new_mode: Optional[str] = "Metro" # Metro, Bus, Carpool (2 ppl), Bicycle, Walk, EV, Remote Work
    electricity_kwh_reduced_monthly: Optional[float] = 0.0

class ImpactCalculationResult(BaseModel):
    co2_avoided_kg_per_week: float
    co2_avoided_kg_per_year: float
    fuel_saved_liters_per_year: float
    money_saved_per_year: float
    personal_sustainability_score: int
    equivalent_trees_planted: float
    emission_factors_used: Dict[str, Any]
    distinction_note: str

class ImpactLogCreate(BaseModel):
    action_type: str
    distance_km: float
    baseline_mode: str
    new_mode: str
    notes: Optional[str] = ""

class CommunityReportCreate(BaseModel):
    city: str
    location_name: str
    latitude: float
    longitude: float
    incident_type: str
    description: str
    severity: str = "Moderate"
    privacy_level: str = "Anonymous"
    image_url: Optional[str] = ""

class CommunityReportOut(CommunityReportCreate):
    id: int
    user_id: str
    upvotes: int
    status: str
    created_at: str
    class Config:
        from_attributes = True
