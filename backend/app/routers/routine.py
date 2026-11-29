import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import RoutinePlan, UserProfile
from ..schemas import DailyRoutineResponse, RoutineGenerateRequest
from ..services.air_quality import fetch_real_air_quality
from ..services.routine_generator import generate_smart_daily_routine
from .user import get_or_create_session_id

router = APIRouter(prefix="/routine", tags=["Daily Planner"])


@router.post("/generate", response_model=DailyRoutineResponse)
async def generate_routine(
    req: RoutineGenerateRequest,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    # 1. Fetch real air quality for the city/coordinates
    aqi_data = await fetch_real_air_quality(
        lat=req.latitude, lon=req.longitude, city_name=req.city
    )

    # 2. Get user profile scoped to session
    user = db.query(UserProfile).filter(UserProfile.id == session_id).first()
    profile_dict = req.user_profile
    if not profile_dict and user:
        profile_dict = {
            "city": user.city,
            "occupation": user.occupation,
            "transport_mode": user.transport_mode,
            "household_type": user.household_type,
            "budget_preference": user.budget_preference,
            "vulnerable_members": user.vulnerable_members,
            "main_concerns": user.main_concerns,
        }
    elif not profile_dict:
        profile_dict = {
            "city": req.city,
            "occupation": "Working Professional",
            "transport_mode": "Car",
            "budget_preference": "Moderate",
            "vulnerable_members": "None",
        }

    routine = generate_smart_daily_routine(aqi_data=aqi_data, user_profile=profile_dict)

    # Save to user-scoped DB record
    try:
        new_plan = RoutinePlan(
            user_id=session_id,
            date=routine["date"],
            city=routine["city"],
            aqi_level=routine["aqi"],
            morning_plan=json.dumps(routine["morning"]),
            afternoon_plan=json.dumps(routine["afternoon"]),
            evening_plan=json.dumps(routine["evening"]),
            night_plan=json.dumps(routine["night"]),
        )
        db.add(new_plan)
        db.commit()
    except Exception:
        db.rollback()

    return routine


@router.get("/saved")
def get_saved_routines(
    session_id: str = Depends(get_or_create_session_id), db: Session = Depends(get_db)
):
    plans = (
        db.query(RoutinePlan)
        .filter(RoutinePlan.user_id == session_id)
        .order_by(RoutinePlan.created_at.desc())
        .limit(10)
        .all()
    )
    results = []
    for p in plans:
        results.append(
            {
                "id": p.id,
                "date": p.date,
                "city": p.city,
                "aqi_level": p.aqi_level,
                "morning": json.loads(p.morning_plan) if p.morning_plan else {},
                "afternoon": json.loads(p.afternoon_plan) if p.afternoon_plan else {},
                "evening": json.loads(p.evening_plan) if p.evening_plan else {},
                "night": json.loads(p.night_plan) if p.night_plan else {},
                "created_at": p.created_at.isoformat() if p.created_at else "",
            }
        )
    return {"saved_routines": results}


@router.delete("/saved/{plan_id}")
def delete_saved_routine(
    plan_id: int,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    """Delete a saved routine plan with strict owner authorization check."""
    plan = db.query(RoutinePlan).filter(RoutinePlan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Routine plan not found.")
    if plan.user_id != session_id:
        raise HTTPException(
            status_code=403,
            detail="Forbidden. You cannot delete another user's routine plan.",
        )

    db.delete(plan)
    db.commit()
    return {"status": "deleted", "id": plan_id}
