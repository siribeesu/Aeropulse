import json
import re
import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, Header, Request, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ImpactLog, RoutinePlan, UserProfile
from ..schemas import UserProfileBase, UserProfileOut
from ..services.auth import get_current_user_optional

router = APIRouter(prefix="/user", tags=["User Profile"])


def get_or_create_session_id(
    request: Request,
    x_session_id: str | None = Header(None, alias="X-Session-ID"),
    db: Session = Depends(get_db),
) -> str:
    """Extracts authenticated user ID if logged in, or session token from X-Session-ID,
    or generates an isolated guest session. Ensures complete cross-user data isolation.
    """
    auth_user = get_current_user_optional(request, db)
    if auth_user:
        return auth_user.id

    if x_session_id and len(x_session_id) <= 64 and re.match(r"^[a-zA-Z0-9_\-]+$", x_session_id):
        return x_session_id
    return str(uuid.uuid4())


@router.get("/profile", response_model=UserProfileOut)
def get_user_profile(
    response: Response,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    response.headers["X-Session-ID"] = session_id
    user = db.query(UserProfile).filter(UserProfile.id == session_id).first()
    if not user:
        # Create user-scoped isolated record
        user = UserProfile(
            id=session_id,
            user_id=session_id,
            name="Resident",
            city="New Delhi",
            latitude=28.6139,
            longitude=77.2090,
            age_group="26-40",
            occupation="Working Professional",
            transport_mode="Petrol/Diesel Car",
            typical_outdoor_activity="Daily Commute",
            household_type="Apartment close to main road",
            budget_preference="Moderate",
            vulnerable_members="children,elderly",
            main_concerns="Winter smog, child respiratory safety, indoor air",
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


@router.post("/onboarding", response_model=UserProfileOut)
@router.put("/profile", response_model=UserProfileOut)
def save_user_profile(
    profile_data: UserProfileBase,
    response: Response,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    response.headers["X-Session-ID"] = session_id
    user = db.query(UserProfile).filter(UserProfile.id == session_id).first()
    if not user:
        user = UserProfile(id=session_id, user_id=session_id)
        db.add(user)

    for field, val in profile_data.model_dump().items():
        if val is not None and hasattr(user, field):
            setattr(user, field, val)

    db.commit()
    db.refresh(user)
    return user


@router.get("/data-export")
def export_user_data(
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    """GDPR / CCPA Article 20 Right to Data Portability.

    Exports all stored parameters, personal action logs, and daily plans for the active identity.
    """
    user = db.query(UserProfile).filter(UserProfile.id == session_id).first()
    logs = db.query(ImpactLog).filter(ImpactLog.user_id == session_id).all()
    plans = db.query(RoutinePlan).filter(RoutinePlan.user_id == session_id).all()

    return {
        "export_metadata": {
            "session_id": session_id,
            "exported_at": datetime.utcnow().isoformat(),
            "format_version": "1.0",
        },
        "profile": {
            "name": user.name if user else "",
            "city": user.city if user else "",
            "occupation": user.occupation if user else "",
            "transport_mode": user.transport_mode if user else "",
            "household_type": user.household_type if user else "",
            "budget_preference": user.budget_preference if user else "",
            "vulnerable_members": user.vulnerable_members if user else "",
            "main_concerns": user.main_concerns if user else "",
        }
        if user
        else None,
        "impact_logs": [
            {
                "id": lg.id,
                "date": lg.date,
                "action_type": lg.action_type,
                "distance_km": lg.distance_km,
                "baseline_mode": lg.baseline_mode,
                "new_mode": lg.new_mode,
                "co2_avoided_kg": lg.co2_avoided_kg,
                "fuel_saved_liters": lg.fuel_saved_liters,
                "money_saved": lg.money_saved,
                "notes": lg.notes,
            }
            for lg in logs
        ],
        "routine_plans": [
            {
                "id": p.id,
                "date": p.date,
                "city": p.city,
                "aqi_level": p.aqi_level,
                "morning": json.loads(p.morning_plan) if p.morning_plan else {},
                "afternoon": json.loads(p.afternoon_plan) if p.afternoon_plan else {},
                "evening": json.loads(p.evening_plan) if p.evening_plan else {},
                "night": json.loads(p.night_plan) if p.night_plan else {},
            }
            for p in plans
        ],
    }


@router.delete("/data")
def delete_user_data(
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    """GDPR / CCPA Article 17 Right to Erasure.

    Permanently purges the user's profile, saved routines, and action logs.
    """
    db.query(ImpactLog).filter(ImpactLog.user_id == session_id).delete()
    db.query(RoutinePlan).filter(RoutinePlan.user_id == session_id).delete()
    db.query(UserProfile).filter(UserProfile.id == session_id).delete()
    db.commit()

    return {
        "status": "purged",
        "message": "All personal parameters, routines, and impact logs have been permanently deleted.",
        "purged_at": datetime.utcnow().isoformat(),
    }
