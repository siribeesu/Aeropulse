from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime
from .database import Base

class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(String, primary_key=True, index=True, default="default_user")
    name = Column(String, default="Resident")
    city = Column(String, default="New Delhi")
    latitude = Column(Float, default=28.6139)
    longitude = Column(Float, default=77.2090)
    age_group = Column(String, default="26-40")
    occupation = Column(String, default="Working Professional")
    transport_mode = Column(String, default="Petrol/Diesel Car")
    typical_outdoor_activity = Column(String, default="Daily Commute")
    household_type = Column(String, default="Apartment close to main road")
    budget_preference = Column(String, default="Moderate")
    vulnerable_members = Column(Text, default="children,elderly")
    main_concerns = Column(Text, default="Winter smog, child respiratory safety, indoor air")
    api_key_override = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class RoutinePlan(Base):
    __tablename__ = "routine_plans"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True, default="default_user")
    date = Column(String, index=True)
    city = Column(String)
    aqi_level = Column(Integer)
    morning_plan = Column(Text)  # JSON string
    afternoon_plan = Column(Text)
    evening_plan = Column(Text)
    night_plan = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class ImpactLog(Base):
    __tablename__ = "impact_logs"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True, default="default_user")
    action_type = Column(String)  # public_transit, carpool, cycling, avoided_trip, energy_saving
    distance_km = Column(Float, default=0.0)
    baseline_mode = Column(String, default="Petrol Car")
    new_mode = Column(String, default="Metro/Bus")
    co2_avoided_kg = Column(Float, default=0.0)
    fuel_saved_liters = Column(Float, default=0.0)
    money_saved = Column(Float, default=0.0)
    notes = Column(Text, default="")
    date = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class CommunityReport(Base):
    __tablename__ = "community_reports"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, default="default_user")
    city = Column(String, index=True)
    location_name = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    incident_type = Column(String)  # Waste burning, Industrial smoke, Construction dust, Vehicle exhaust
    description = Column(Text)
    severity = Column(String, default="Moderate")  # Low, Moderate, High, Critical
    privacy_level = Column(String, default="Anonymous")
    image_url = Column(String, default="")
    upvotes = Column(Integer, default=1)
    status = Column(String, default="Reported")  # Reported, Investigating, Resolved
    created_at = Column(DateTime, default=datetime.utcnow)

class CommunityChallenge(Base):
    __tablename__ = "community_challenges"
    
    id = Column(String, primary_key=True)
    title = Column(String)
    description = Column(Text)
    target_metric = Column(String)
    participants_count = Column(Integer, default=0)
    co2_saved_kg = Column(Float, default=0.0)
    duration = Column(String)
    icon = Column(String)
    active = Column(Boolean, default=True)
