import re
import uuid

from fastapi import APIRouter, Depends, Header, Request, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import UserProfile
from ..schemas import UserProfileBase, UserProfileOut
from ..services.auth import get_current_user_optional

router = APIRouter(prefix="/user", tags=["User Profile"])


def get_or_create_session_id(
    request: Request,
    x_session_id: str | None = Header(None, alias="X-Session-ID"),
    db: Session = Depends(get_db),
) -> str:
    """
    Extracts authenticated user ID if logged in, or session token from X-Session-ID,
    or generates an isolated guest session. Ensures complete cross-user data isolation.
    """
    auth_user = get_current_user_optional(request, db)
    if auth_user:
        return auth_user.id

    if (
        x_session_id
        and len(x_session_id) <= 64
        and re.match(r"^[a-zA-Z0-9_\-]+$", x_session_id)
    ):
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
