import re

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import User, UserProfile
from ..schemas import AuthResponse, UserLogin, UserOut, UserRegister
from ..services.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/register", response_model=AuthResponse)
def register_user(req: UserRegister, response: Response, db: Session = Depends(get_db)):
    email_clean = req.email.strip().lower()
    if not re.match(r"^[^@]+@[^@]+\.[^@]+$", email_clean):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid email format.",
        )

    existing_user = db.query(User).filter(User.email == email_clean).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    # First user or explicit moderator signup can be moderator
    user_count = db.query(User).count()
    assigned_role = (
        req.role
        if req.role in ["moderator", "admin"]
        else ("moderator" if user_count == 0 else "user")
    )

    new_user = User(
        email=email_clean,
        hashed_password=hash_password(req.password),
        full_name=req.full_name.strip() if req.full_name else email_clean.split("@")[0],
        role=assigned_role,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Automatically create user profile linked to this user
    profile = UserProfile(
        id=new_user.id, user_id=new_user.id, name=new_user.full_name or "Resident"
    )
    db.merge(profile)
    db.commit()

    token = create_access_token(
        {"sub": new_user.id, "email": new_user.email, "role": new_user.role}
    )
    _set_auth_cookie(response, token)

    return AuthResponse(
        access_token=token, token_type="bearer", user=UserOut.model_validate(new_user)
    )


@router.post("/login", response_model=AuthResponse)
def login_user(req: UserLogin, response: Response, db: Session = Depends(get_db)):
    email_clean = req.email.strip().lower()
    user = (
        db.query(User).filter(User.email == email_clean, User.is_active).first()
    )

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token(
        {"sub": user.id, "email": user.email, "role": user.role}
    )
    _set_auth_cookie(response, token)

    return AuthResponse(
        access_token=token, token_type="bearer", user=UserOut.model_validate(user)
    )


@router.post("/logout")
def logout_user(response: Response):
    response.delete_cookie(key="access_token", httponly=True, samesite="lax")
    return {"message": "Successfully logged out.", "status": "ok"}


@router.get("/me", response_model=UserOut)
def get_current_user_info(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)
