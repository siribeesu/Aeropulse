from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import UserProfile
from ..schemas import UserProfileBase, UserProfileOut

router = APIRouter(prefix="/user", tags=["User Profile"])

@router.get("/profile", response_model=UserProfileOut)
def get_user_profile(db: Session = Depends(get_db)):
    user = db.query(UserProfile).filter(UserProfile.id == "default_user").first()
    if not user:
        # Create default
        user = UserProfile(
            id="default_user",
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
            main_concerns="Winter smog, child respiratory safety, indoor air"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

@router.post("/onboarding", response_model=UserProfileOut)
@router.put("/profile", response_model=UserProfileOut)
def save_user_profile(profile_data: UserProfileBase, db: Session = Depends(get_db)):
    user = db.query(UserProfile).filter(UserProfile.id == "default_user").first()
    if not user:
        user = UserProfile(id="default_user")
        db.add(user)

    for field, val in profile_data.dict().items():
        if val is not None:
            setattr(user, field, val)
    
    db.commit()
    db.refresh(user)
    return user
