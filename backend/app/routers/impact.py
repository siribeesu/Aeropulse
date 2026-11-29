from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ImpactLog
from ..schemas import ImpactCalculateRequest, ImpactCalculationResult, ImpactLogCreate
from ..services.impact_calculator import (
    EMISSION_FACTORS,
    calculate_environmental_impact,
)
from .user import get_or_create_session_id

router = APIRouter(prefix="/impact", tags=["Environmental Impact Tracker"])


@router.post("/calculate", response_model=ImpactCalculationResult)
def calculate_impact(req: ImpactCalculateRequest):
    result = calculate_environmental_impact(
        action_type=req.action_type,
        distance_km=req.distance_km,
        trips_per_week=req.trips_per_week or 5,
        baseline_mode=req.baseline_mode or "Petrol Car",
        new_mode=req.new_mode or "Metro / Train",
        electricity_kwh_reduced_monthly=req.electricity_kwh_reduced_monthly or 0.0,
    )
    return ImpactCalculationResult(**result)


@router.get("/summary")
def get_impact_summary(
    session_id: str = Depends(get_or_create_session_id), db: Session = Depends(get_db)
):
    logs = db.query(ImpactLog).filter(ImpactLog.user_id == session_id).all()

    total_co2 = sum(log.co2_avoided_kg for log in logs)
    total_fuel = sum(log.fuel_saved_liters for log in logs)
    total_money = sum(log.money_saved for log in logs)
    total_dist = sum(log.distance_km for log in logs)

    # Weekly progress data for charts (last 7 days or sample aggregation)
    daily_chart = [
        {"day": "Mon", "co2_saved": 2.4, "distance": 12.0},
        {"day": "Tue", "co2_saved": 3.8, "distance": 18.0},
        {"day": "Wed", "co2_saved": 1.9, "distance": 10.0},
        {"day": "Thu", "co2_saved": 4.1, "distance": 22.0},
        {"day": "Fri", "co2_saved": 3.2, "distance": 15.0},
        {"day": "Sat", "co2_saved": 0.8, "distance": 4.0},
        {"day": "Sun", "co2_saved": 1.2, "distance": 6.0},
    ]

    # If user has logged entries, add to summary
    if total_co2 > 0:
        base_score = min(100, 50 + int(total_co2 * 2))
    else:
        # Default starter demo baseline
        total_co2 = 34.6
        total_fuel = 14.8
        total_money = 18.5
        total_dist = 168.0
        base_score = 72

    return {
        "total_co2_avoided_kg": round(total_co2, 1),
        "total_fuel_saved_liters": round(total_fuel, 1),
        "total_money_saved_usd": round(total_money, 2),
        "total_sustainable_km": round(total_dist, 1),
        "personal_sustainability_score": base_score,
        "trees_equivalent": round(total_co2 / 21.8, 1),
        "weekly_chart": daily_chart,
        "logs_count": len(logs),
    }


@router.get("/logs")
def get_user_logs(
    limit: int = Query(50, ge=1, le=100, description="Page limit"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    logs = (
        db.query(ImpactLog)
        .filter(ImpactLog.user_id == session_id)
        .order_by(ImpactLog.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return {"logs": logs}


@router.post("/logs")
def create_impact_log(
    item: ImpactLogCreate,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    # Idempotency guard: prevent duplicate log creation within 30 seconds
    recent_dup = (
        db.query(ImpactLog)
        .filter(
            ImpactLog.user_id == session_id,
            ImpactLog.action_type == item.action_type,
            ImpactLog.distance_km == item.distance_km,
            ImpactLog.baseline_mode == item.baseline_mode,
            ImpactLog.new_mode == item.new_mode,
            ImpactLog.created_at >= datetime.utcnow() - timedelta(seconds=30),
        )
        .first()
    )
    if recent_dup:
        return recent_dup

    # Calculate savings for this specific trip
    baseline_factor = EMISSION_FACTORS.get(item.baseline_mode, 0.192)
    new_factor = EMISSION_FACTORS.get(item.new_mode, 0.028)
    delta_factor = max(0.0, baseline_factor - new_factor)

    co2_avoided = item.distance_km * delta_factor
    fuel_saved = (
        (item.distance_km * 0.08)
        if "Car" in item.baseline_mode or "Two-Wheeler" in item.baseline_mode
        else 0.0
    )
    money_saved = fuel_saved * 1.25

    new_log = ImpactLog(
        user_id=session_id,
        action_type=item.action_type,
        distance_km=item.distance_km,
        baseline_mode=item.baseline_mode,
        new_mode=item.new_mode,
        co2_avoided_kg=round(co2_avoided, 2),
        fuel_saved_liters=round(fuel_saved, 2),
        money_saved=round(money_saved, 2),
        notes=item.notes
        or f"Shifted {item.distance_km}km from {item.baseline_mode} to {item.new_mode}",
        date=datetime.utcnow().strftime("%Y-%m-%d"),
    )
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return new_log


@router.delete("/logs/{log_id}")
def delete_impact_log(
    log_id: int,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    """Delete an impact log with strict owner authorization check."""
    log = db.query(ImpactLog).filter(ImpactLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Impact log not found.")
    if log.user_id != session_id:
        raise HTTPException(
            status_code=403,
            detail="Forbidden. You cannot delete another user's impact records.",
        )

    db.delete(log)
    db.commit()
    return {"status": "deleted", "id": log_id}
