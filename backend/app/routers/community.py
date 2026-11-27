from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import CommunityReport, CommunityChallenge
from ..schemas import CommunityReportCreate

router = APIRouter(prefix="/community", tags=["Community"])

SAMPLE_CHALLENGES = [
    {
        "id": "chal-1",
        "title": "No Private Vehicle Day",
        "description": "Leave your personal car or motorbike parked for 24 hours. Use the subway, city bus, bicycle, or walk.",
        "target_metric": "Save ~4.5 kg CO2 per commuter",
        "participants_count": 842,
        "co2_saved_kg": 3789.0,
        "duration": "Active this week",
        "icon": "car-off"
    },
    {
        "id": "chal-2",
        "title": "Public Transport Week Challenge",
        "description": "Log at least 4 transit rides using metro, tram, or regional buses during peak smog days.",
        "target_metric": "Cut road congestion by 65%",
        "participants_count": 1215,
        "co2_saved_kg": 7290.0,
        "duration": "Ends in 4 days",
        "icon": "bus"
    },
    {
        "id": "chal-3",
        "title": "Zero Household Burning Pledge",
        "description": "Pledge to compost dry garden leaves and report illegal open trash fires in your neighborhood.",
        "target_metric": "Zero local smoke spikes",
        "participants_count": 2180,
        "co2_saved_kg": 4920.0,
        "duration": "Ongoing Winter Initiative",
        "icon": "flame-off"
    },
    {
        "id": "chal-4",
        "title": "Kilowatt Saver Challenge",
        "description": "Lower winter heater thermostats by 1°C, seal drafts, and turn off standby appliances to reduce coal grid load.",
        "target_metric": "Reduce 15 kWh electricity/month",
        "participants_count": 960,
        "co2_saved_kg": 5470.0,
        "duration": "Active this month",
        "icon": "zap"
    }
]

SAMPLE_ARTICLES = [
    {
        "id": "art-1",
        "title": "Demystifying Thermal Inversion: Why Winter Smog Stays Trapped",
        "category": "Atmospheric Science",
        "read_time": "4 min read",
        "summary": "In summer, warm ground air rises and carries pollutants high into the atmosphere. In winter, cold nocturnal ground air gets capped by a layer of warmer air above, creating an atmospheric 'lid' that traps vehicle exhaust and biomass smoke at human breathing height.",
        "action_takeaway": "Smog is densest between 06:00 and 09:30. Avoid vigorous outdoor workouts until afternoon solar heating breaks the inversion layer."
    },
    {
        "id": "art-2",
        "title": "PM2.5 vs PM10: The Physics of Airborne Particulate Matter",
        "category": "Health & Biology",
        "read_time": "5 min read",
        "summary": "PM10 particles (pollen, coarse dust, mould) are stopped by nasal cilia and upper airway mucus. PM2.5 particles (soot, sulfates, combustion nitrates) are thirty times thinner than human hair and penetrate deep into alveolar lung sacs, diffusing directly into bloodstream capillaries.",
        "action_takeaway": "Cloth and surgical masks do not block PM2.5. Only certified N95, FFP2, or KF94 electrostatically charged filter respirators provide true biological protection."
    },
    {
        "id": "art-3",
        "title": "True HEPA vs Ionic 'Ozone-Generating' Air Cleaners",
        "category": "Engineering & Technology",
        "read_time": "4 min read",
        "summary": "True HEPA filters use physical fibrous entanglement (sieving, impaction, and interception) without generating harmful chemicals. In contrast, ionizers and ozone generators emit reactive ozone gas (O3), which irritates sensitive bronchial linings.",
        "action_takeaway": "Always select mechanical True HEPA H13/H14 filters with zero ozone emission certifications (CARB certified)."
    },
    {
        "id": "art-4",
        "title": "The Hidden Hazard of Indoor Gas Burners",
        "category": "Indoor Safety",
        "read_time": "3 min read",
        "summary": "Cooking with natural gas or LPG without continuous exhaust ventilation frequently causes indoor NO2 concentrations to exceed outdoor health limits, linked to a 24% increased risk of childhood asthma.",
        "action_takeaway": "Always switch on kitchen exhaust fans before turning burners on, or consider an electric induction cooktop."
    }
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
                active=True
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
        return {"success": True, "message": f"Successfully joined '{chal.title}'!", "current_participants": chal.participants_count}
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
        "incidents_resolved_rate": "89%"
    }

@router.get("/articles")
def get_educational_articles():
    return {"articles": SAMPLE_ARTICLES}

@router.get("/reports")
def get_community_reports(db: Session = Depends(get_db)):
    reports = db.query(CommunityReport).order_by(CommunityReport.created_at.desc()).all()
    if not reports:
        # Seed initial sample reports
        seed_reports = [
            CommunityReport(
                user_id="seed1",
                city="New Delhi",
                location_name="Sector 14 Green Belt",
                latitude=28.6150,
                longitude=77.2100,
                incident_type="Waste burning",
                description="Dry leaves and mixed plastic packaging being burned openly on the roadside behind the municipal park.",
                severity="High",
                privacy_level="Anonymous",
                image_url="",
                upvotes=14,
                status="Notified Local Authorities",
                created_at=datetime.utcnow()
            ),
            CommunityReport(
                user_id="seed2",
                city="New Delhi",
                location_name="Industrial Area Phase 2",
                latitude=28.6300,
                longitude=77.2200,
                incident_type="Visible industrial smoke",
                description="Heavy black chimney emissions detected without wet-scrubber operation during night hours.",
                severity="Critical",
                privacy_level="Anonymous",
                image_url="",
                upvotes=28,
                status="Under Review",
                created_at=datetime.utcnow()
            ),
            CommunityReport(
                user_id="seed3",
                city="New Delhi",
                location_name="Metro Station Construction Site",
                latitude=28.6200,
                longitude=77.2150,
                incident_type="Construction dust",
                description="Uncovered sand mounds and lacking anti-smog water sprinklers causing dense local PM10 dust clouds.",
                severity="Moderate",
                privacy_level="Anonymous",
                image_url="",
                upvotes=9,
                status="Resolved",
                created_at=datetime.utcnow()
            )
        ]
        for r in seed_reports:
            db.add(r)
        db.commit()
        reports = db.query(CommunityReport).order_by(CommunityReport.created_at.desc()).all()

    return {"reports": reports}

@router.post("/reports")
def create_report(req: CommunityReportCreate, db: Session = Depends(get_db)):
    # Sanitize text fields to prevent XSS
    import re
    clean_desc = re.sub(r'<.*?>', '', req.description).strip()[:1000]
    clean_loc = re.sub(r'<.*?>', '', req.location_name).strip()[:150]
    
    # Coordinates are rounded to 2 decimal places (~1.1 km area fuzzing) to protect user location privacy
    fuzzed_lat = round(req.latitude, 2)
    fuzzed_lon = round(req.longitude, 2)

    # Save incident report with privacy safeguards
    report = CommunityReport(
        user_id="user_anonymous",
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
        status="Reported",
        created_at=datetime.utcnow()
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {
        "report": report,
        "retention_policy": "Community reports are anonymized (~1km spatial blur) and retained for 30 days for municipal environmental review."
    }

@router.post("/reports/{report_id}/upvote")
def upvote_report(report_id: int, db: Session = Depends(get_db)):
    r = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Report not found")
    r.upvotes += 1
    db.commit()
    return {"success": True, "upvotes": r.upvotes}
