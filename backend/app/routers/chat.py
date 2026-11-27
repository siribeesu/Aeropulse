from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import UserProfile
from ..schemas import ChatRequest, ChatResponse
from ..services.ai_advisor import generate_ai_chat_response

router = APIRouter(prefix="/chat", tags=["AI Assistant"])

@router.post("/message", response_model=ChatResponse)
async def chat_with_assistant(req: ChatRequest, db: Session = Depends(get_db)):
    # Retrieve user profile if saved
    user = db.query(UserProfile).filter(UserProfile.id == "default_user").first()
    user_dict = req.user_profile
    api_key_override = None

    if user:
        if not user_dict:
            user_dict = {
                "city": user.city,
                "occupation": user.occupation,
                "transport_mode": user.transport_mode,
                "household_type": user.household_type,
                "budget_preference": user.budget_preference,
                "vulnerable_members": user.vulnerable_members,
                "main_concerns": user.main_concerns
            }
        api_key_override = user.api_key_override

    history_dicts = [h.dict() for h in (req.conversation_history or [])]
    
    response = await generate_ai_chat_response(
        user_message=req.message,
        conversation_history=history_dicts,
        aqi_context=req.aqi_context,
        user_profile=user_dict,
        api_key_override=api_key_override
    )
    
    return ChatResponse(**response)
