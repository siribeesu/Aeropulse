import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, default="")
    role = Column(String, default="user", index=True)  # user, moderator, admin
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(String, primary_key=True, index=True, default="default_user")
    user_id = Column(
        String, index=True, nullable=True
    )  # Links to User.id when authenticated
    name = Column(String, default="Resident")
    city = Column(String, default="New Delhi", index=True)
    latitude = Column(Float, default=28.6139)
    longitude = Column(Float, default=77.2090)
    age_group = Column(String, default="26-40")
    occupation = Column(String, default="Working Professional")
    transport_mode = Column(String, default="Petrol/Diesel Car")
    typical_outdoor_activity = Column(String, default="Daily Commute")
    household_type = Column(String, default="Apartment close to main road")
    budget_preference = Column(String, default="Moderate")
    vulnerable_members = Column(Text, default="children,elderly")
    main_concerns = Column(
        Text, default="Winter smog, child respiratory safety, indoor air"
    )
    api_key_override = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class RoutinePlan(Base):
    __tablename__ = "routine_plans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True, default="default_user")
    date = Column(String, index=True)
    city = Column(String, index=True)
    aqi_level = Column(Integer)
    morning_plan = Column(Text)  # JSON string
    afternoon_plan = Column(Text)
    evening_plan = Column(Text)
    night_plan = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class ImpactLog(Base):
    __tablename__ = "impact_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True, default="default_user")
    action_type = Column(
        String, index=True
    )  # public_transit, carpool, cycling, avoided_trip, energy_saving
    distance_km = Column(Float, default=0.0)
    baseline_mode = Column(String, default="Petrol Car")
    new_mode = Column(String, default="Metro/Bus")
    co2_avoided_kg = Column(Float, default=0.0)
    fuel_saved_liters = Column(Float, default=0.0)
    money_saved = Column(Float, default=0.0)
    notes = Column(Text, default="")
    date = Column(String, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class CommunityReport(Base):
    __tablename__ = "community_reports"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String, index=True, default="default_user")
    city = Column(String, index=True)
    location_name = Column(String)
    latitude = Column(Float, index=True)
    longitude = Column(Float, index=True)
    incident_type = Column(
        String, index=True
    )  # Waste burning, Industrial smoke, Construction dust, Vehicle exhaust
    description = Column(Text)
    severity = Column(String, default="Moderate")  # Low, Moderate, High, Critical
    privacy_level = Column(String, default="Anonymous")
    image_url = Column(String, default="")
    upvotes = Column(Integer, default=0)
    status = Column(
        String, default="pending", index=True
    )  # pending, verified, rejected, archived, Resolved
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("ix_reports_city_status", "city", "status"),
        Index("ix_reports_lat_lon", "latitude", "longitude"),
    )


class ReportUpvote(Base):
    __tablename__ = "report_upvotes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_id = Column(Integer, index=True, nullable=False)
    user_id = Column(String, index=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint("report_id", "user_id", name="uq_report_user_upvote"),
    )


class ReportAuditLog(Base):
    __tablename__ = "report_audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    report_id = Column(Integer, index=True, nullable=False)
    changed_by = Column(String, index=True, nullable=False)  # user_id or moderator
    old_status = Column(String, nullable=False)
    new_status = Column(String, nullable=False)
    reason = Column(String, default="")
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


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
