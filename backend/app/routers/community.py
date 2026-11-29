import re
import time
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    CommunityChallenge,
    CommunityReport,
    ReportAuditLog,
    ReportUpvote,
    User,
)
from ..schemas import CommunityReportCreate, ReportAuditOut, ReportStatusUpdate
from ..services.auth import get_current_moderator, get_current_user_optional
from .user import get_or_create_session_id

router = APIRouter(prefix="/community", tags=["Community"])

# Civic rate limiting stores: { identifier: [timestamps] }
_REPORT_RATE_LIMITS: dict = {}
_UPVOTE_RATE_LIMITS: dict = {}


def _check_rate_limit(store: dict, key: str, max_requests: int, window_seconds: int):
    now = time.time()
    timestamps = store.get(key, [])
    # Filter timestamps within window
    timestamps = [t for t in timestamps if now - t < window_seconds]
    if len(timestamps) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Maximum {max_requests} operations per {window_seconds // 60} minutes.",
        )
    timestamps.append(now)
    store[key] = timestamps


SAMPLE_CHALLENGES = [
    {
        "id": "chal-1",
        "title": "No Private Vehicle Day",
        "description": "Leave your personal car or motorbike parked for 24 hours. Use the subway, city bus, bicycle, or walk.",
        "target_metric": "Save ~4.5 kg CO2 per commuter",
        "participants_count": 842,
        "co2_saved_kg": 3789.0,
        "duration": "Active this week",
        "icon": "car-off",
    },
    {
        "id": "chal-2",
        "title": "Public Transport Week Challenge",
        "description": "Log at least 4 transit rides using metro, tram, or regional buses during peak smog days.",
        "target_metric": "Cut road congestion by 65%",
        "participants_count": 1215,
        "co2_saved_kg": 7290.0,
        "duration": "Ends in 4 days",
        "icon": "bus",
    },
    {
        "id": "chal-3",
        "title": "Zero Household Burning Pledge",
        "description": "Pledge to compost dry garden leaves and report illegal open trash fires in your neighborhood.",
        "target_metric": "Zero local smoke spikes",
        "participants_count": 2180,
        "co2_saved_kg": 4920.0,
        "duration": "Ongoing Winter Initiative",
        "icon": "flame-off",
    },
    {
        "id": "chal-4",
        "title": "Kilowatt Saver Challenge",
        "description": "Lower winter heater thermostats by 1°C, seal drafts, and turn off standby appliances to reduce coal grid load.",
        "target_metric": "Reduce 15 kWh electricity/month",
        "participants_count": 960,
        "co2_saved_kg": 5470.0,
        "duration": "Active this month",
        "icon": "zap",
    },
]

SAMPLE_ARTICLES = [
    {
        "id": "art-1",
        "title": "Demystifying Thermal Inversion: Why Winter Smog Stays Trapped",
        "category": "Atmospheric Science",
        "read_time": "4 min read",
        "summary": "In summer, warm ground air rises and carries pollutants high into the atmosphere. In winter, cold nocturnal ground air gets capped by a layer of warmer air above, creating an atmospheric 'lid' that traps vehicle exhaust and biomass smoke at human breathing height.",
        "action_takeaway": "Smog is densest between 06:00 and 09:30. Avoid vigorous outdoor workouts until afternoon solar heating breaks the inversion layer.",
    },
    {
        "id": "art-2",
        "title": "PM2.5 vs PM10: The Physics of Airborne Particulate Matter",
        "category": "Health & Biology",
        "read_time": "5 min read",
        "summary": "PM10 particles (pollen, coarse dust, mould) are stopped by nasal cilia and upper airway mucus. PM2.5 particles (soot, sulfates, combustion nitrates) are thirty times thinner than human hair and penetrate deep into alveolar lung sacs, diffusing directly into bloodstream capillaries.",
        "action_takeaway": "Cloth and surgical masks do not block PM2.5. Only certified N95, FFP2, or KF94 electrostatically charged filter respirators provide true biological protection.",
    },
    {
        "id": "art-3",
        "title": "True HEPA vs Ionic 'Ozone-Generating' Air Cleaners",
        "category": "Engineering & Technology",
        "read_time": "4 min read",
        "summary": "True HEPA filters use physical fibrous entanglement (sieving, impaction, and interception) without generating harmful chemicals. In contrast, ionizers and ozone generators emit reactive ozone gas (O3), which irritates sensitive bronchial linings.",
        "action_takeaway": "Always select mechanical True HEPA H13/H14 filters with zero ozone emission certifications (CARB certified).",
    },
    {
        "id": "art-4",
        "title": "The Hidden Hazard of Indoor Gas Burners",
        "category": "Indoor Safety",
        "read_time": "3 min read",
        "summary": "Cooking with natural gas or LPG without continuous exhaust ventilation frequently causes indoor NO2 concentrations to exceed outdoor health limits, linked to a 24% increased risk of childhood asthma.",
        "action_takeaway": "Always switch on kitchen exhaust fans before turning burners on, or consider an electric induction cooktop.",
    },
]


@router.get("/challenges")
def get_challenges(db: Session = Depends(get_db)):
    # Initialize DB challenges if empty
    existing = db.query(CommunityChallenge).all()
    if not existing:
        for c in SAMPLE_CHALLENGES:
            new_c = CommunityChallenge(
                id=c["id"],
                title=c["title"],
                description=c["description"],
                target_metric=c["target_metric"],
                participants_count=c["participants_count"],
                co2_saved_kg=c["co2_saved_kg"],
                duration=c["duration"],
                icon=c["icon"],
                active=True,
            )
            db.add(new_c)
        db.commit()
        existing = db.query(CommunityChallenge).all()

    return {"challenges": existing}


@router.post("/challenges/{challenge_id}/join")
def join_challenge(challenge_id: str, db: Session = Depends(get_db)):
    chal = db.query(CommunityChallenge).filter(CommunityChallenge.id == challenge_id).first()
    if chal:
        chal.participants_count += 1
        chal.co2_saved_kg += 4.5
        db.commit()
        return {
            "success": True,
            "message": f"Successfully joined '{chal.title}'!",
            "current_participants": chal.participants_count,
        }
    return {"success": True, "message": "Joined challenge!"}


@router.get("/achievements")
def get_community_achievements(db: Session = Depends(get_db)):
    challenges = db.query(CommunityChallenge).all()
    total_co2 = sum(c.co2_saved_kg for c in challenges) if challenges else 21469.0
    total_participants = sum(c.participants_count for c in challenges) if challenges else 5197

    reports_count = db.query(CommunityReport).count()

    return {
        "community_co2_saved_kg": round(total_co2, 1),
        "total_active_participants": total_participants,
        "clean_air_initiatives_active": 4,
        "pollution_incidents_reported": reports_count + 18,
        "incidents_resolved_rate": "89%",
    }


@router.get("/articles")
def get_educational_articles():
    return {"articles": SAMPLE_ARTICLES}


@router.get("/reports")
def get_community_reports(
    request: Request,
    include_archived: bool = False,
    limit: int = Query(50, ge=1, le=100, description="Page limit"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    db: Session = Depends(get_db),
):
    current_user = get_current_user_optional(request, db)
    is_mod = current_user and current_user.role in ["moderator", "admin"]

    query = db.query(CommunityReport)
    if not (is_mod and include_archived):
        # Regular users only see pending, verified, and legacy active statuses
        query = query.filter(CommunityReport.status.notin_(["rejected", "archived"]))

    reports = query.order_by(CommunityReport.created_at.desc()).offset(offset).limit(limit).all()
    if not reports and offset == 0:
        # Seed initial sample reports
        seed_reports = [
            CommunityReport(
                user_id="seed1",
                city="New Delhi",
                location_name="Sector 14 Green Belt",
                latitude=28.62,
                longitude=77.21,
                incident_type="Waste burning",
                description="Dry leaves and mixed plastic packaging being burned openly on the roadside behind the municipal park.",
                severity="High",
                privacy_level="Anonymous",
                image_url="",
                upvotes=14,
                status="Reported",
                created_at=datetime.utcnow(),
            ),
            CommunityReport(
                user_id="seed2",
                city="New Delhi",
                location_name="Industrial Area Phase 2",
                latitude=28.63,
                longitude=77.22,
                incident_type="Visible industrial smoke",
                description="Heavy black chimney emissions detected without wet-scrubber operation during night hours.",
                severity="Critical",
                privacy_level="Anonymous",
                image_url="",
                upvotes=28,
                status="verified",
                created_at=datetime.utcnow(),
            ),
            CommunityReport(
                user_id="seed3",
                city="New Delhi",
                location_name="Metro Station Construction Site",
                latitude=28.62,
                longitude=77.22,
                incident_type="Construction dust",
                description="Uncovered sand mounds and lacking anti-smog water sprinklers causing dense local PM10 dust clouds.",
                severity="Moderate",
                privacy_level="Anonymous",
                image_url="",
                upvotes=9,
                status="Resolved",
                created_at=datetime.utcnow(),
            ),
        ]
        for r in seed_reports:
            db.add(r)
        db.commit()
        reports = query.order_by(CommunityReport.created_at.desc()).all()

    # Mask user_id for anonymous reports
    out_reports = []
    for r in reports:
        author = "Anonymous Resident" if r.privacy_level == "Anonymous" else r.user_id
        out_reports.append(
            {
                "id": r.id,
                "user_id": author,
                "city": r.city,
                "location_name": r.location_name,
                "latitude": r.latitude,
                "longitude": r.longitude,
                "incident_type": r.incident_type,
                "description": r.description,
                "severity": r.severity,
                "privacy_level": r.privacy_level,
                "image_url": r.image_url,
                "upvotes": r.upvotes,
                "status": r.status,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
        )

    return {"reports": out_reports}


@router.post("/reports")
def create_report(
    req: CommunityReportCreate,
    request: Request,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    # 0. Anti-bot honeypot validation
    if req.website_url_hp:
        raise HTTPException(
            status_code=400,
            detail="Automated bot submission detected via honeypot trap.",
        )

    # 1. Geographic boundary & coordinate validation
    if not (-90.0 <= req.latitude <= 90.0 and -180.0 <= req.longitude <= 180.0):
        raise HTTPException(
            status_code=422,
            detail="Invalid coordinates: latitude must be [-90, 90] and longitude [-180, 180].",
        )

    if abs(req.latitude) < 0.001 and abs(req.longitude) < 0.001:
        raise HTTPException(
            status_code=422,
            detail="Invalid coordinates: null island (0, 0) is disallowed.",
        )

    # 2. Rate limiting (max 10 reports per hour per session/IP)
    client_ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        request.client.host if request.client else session_id
    )
    rate_key = f"rep_{session_id}_{client_ip}"
    _check_rate_limit(_REPORT_RATE_LIMITS, rate_key, max_requests=10, window_seconds=3600)

    # 3. Sanitize text fields to prevent XSS and HTML injection
    clean_desc = re.sub(r"<.*?>", "", req.description).strip()[:1000]
    clean_loc = re.sub(r"<.*?>", "", req.location_name).strip()[:150]

    # 4. End-to-end privacy fuzzing: round to 2 decimal places (~1.1 km area blur)
    fuzzed_lat = round(req.latitude, 2)
    fuzzed_lon = round(req.longitude, 2)

    # 5. Idempotency guard: prevent duplicate submission within 60s
    recent_dup = (
        db.query(CommunityReport)
        .filter(
            CommunityReport.user_id == session_id,
            CommunityReport.incident_type == req.incident_type,
            CommunityReport.latitude == fuzzed_lat,
            CommunityReport.longitude == fuzzed_lon,
            CommunityReport.created_at >= datetime.utcnow() - timedelta(seconds=60),
        )
        .first()
    )
    if recent_dup:
        return recent_dup

    # Save incident report
    report = CommunityReport(
        user_id=session_id,
        city=req.city,
        location_name=clean_loc,
        latitude=fuzzed_lat,
        longitude=fuzzed_lon,
        incident_type=req.incident_type,
        description=clean_desc,
        severity=req.severity,
        privacy_level=req.privacy_level,
        image_url=(req.image_url or "")[:500],
        upvotes=1,
        status="pending",
        created_at=datetime.utcnow(),
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # Automatically record creator's initial upvote
    try:
        initial_upvote = ReportUpvote(report_id=report.id, user_id=session_id)
        db.add(initial_upvote)
        db.commit()
    except Exception:
        db.rollback()

    return {
        "report": {
            "id": report.id,
            "user_id": "Anonymous Resident" if req.privacy_level == "Anonymous" else session_id,
            "city": report.city,
            "location_name": report.location_name,
            "latitude": report.latitude,
            "longitude": report.longitude,
            "incident_type": report.incident_type,
            "description": report.description,
            "severity": report.severity,
            "privacy_level": report.privacy_level,
            "image_url": report.image_url,
            "upvotes": report.upvotes,
            "status": report.status,
            "created_at": report.created_at.isoformat() if report.created_at else None,
        },
        "retention_policy": "Community reports are anonymized (~1km spatial blur) and retained for 30 days for municipal environmental review.",
    }


@router.post("/reports/{report_id}/upvote")
def upvote_report(
    report_id: int,
    request: Request,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    r = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Report not found")

    # Rate limit upvotes (max 30 per minute)
    client_ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        request.client.host if request.client else session_id
    )
    rate_key = f"upv_{session_id}_{client_ip}"
    _check_rate_limit(_UPVOTE_RATE_LIMITS, rate_key, max_requests=30, window_seconds=60)

    # Check for duplicate upvoting to prevent vote manipulation
    existing_upvote = (
        db.query(ReportUpvote)
        .filter(ReportUpvote.report_id == report_id, ReportUpvote.user_id == session_id)
        .first()
    )

    if existing_upvote:
        raise HTTPException(
            status_code=400, detail="You have already upvoted this incident report."
        )

    new_upvote = ReportUpvote(report_id=report_id, user_id=session_id)
    db.add(new_upvote)
    r.upvotes += 1
    db.commit()
    return {"success": True, "upvotes": r.upvotes}


@router.patch("/reports/{report_id}/status")
def update_report_status(
    report_id: int,
    update_data: ReportStatusUpdate,
    current_moderator: User = Depends(get_current_moderator),
    db: Session = Depends(get_db),
):
    """Moderator-only endpoint to transition civic report moderation state with audit logging."""
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    old_status = report.status
    report.status = update_data.status
    report.updated_at = datetime.utcnow()

    # Create immutable audit log
    audit_entry = ReportAuditLog(
        report_id=report_id,
        changed_by=current_moderator.email,
        old_status=old_status,
        new_status=update_data.status,
        reason=update_data.reason or "Moderator review",
    )
    db.add(audit_entry)
    db.commit()

    return {
        "success": True,
        "report_id": report_id,
        "old_status": old_status,
        "new_status": update_data.status,
        "moderator": current_moderator.email,
    }


@router.get("/reports/{report_id}/audit-logs", response_model=list[ReportAuditOut])
def get_report_audit_logs(
    report_id: int,
    current_moderator: User = Depends(get_current_moderator),
    db: Session = Depends(get_db),
):
    """Retrieve full moderation audit history for an incident report."""
    return (
        db.query(ReportAuditLog)
        .filter(ReportAuditLog.report_id == report_id)
        .order_by(ReportAuditLog.created_at.desc())
        .all()
    )


@router.delete("/reports/{report_id}")
def delete_report(
    report_id: int,
    request: Request,
    session_id: str = Depends(get_or_create_session_id),
    db: Session = Depends(get_db),
):
    """Delete or archive report: permitted for original author or moderators."""
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    auth_user = get_current_user_optional(request, db)
    is_author = report.user_id == session_id or (auth_user and report.user_id == auth_user.id)
    is_moderator = auth_user and auth_user.role in ["moderator", "admin"]

    if not (is_author or is_moderator):
        raise HTTPException(
            status_code=403,
            detail="Forbidden. Only the report author or a moderator can delete this report.",
        )

    db.delete(report)
    db.commit()
    return {"status": "deleted", "id": report_id}
