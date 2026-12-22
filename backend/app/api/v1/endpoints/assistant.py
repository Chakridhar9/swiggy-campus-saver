from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.assistant import AssistantChatRequest, AssistantChatResponse
from app.services.assistant_service import handle_assistant_chat

router = APIRouter()


@router.post("/chat", response_model=AssistantChatResponse)
async def assistant_chat(
    payload: AssistantChatRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> AssistantChatResponse:
    return await handle_assistant_chat(
        db=db,
        current_user=current_student,
        payload=payload,
    )
