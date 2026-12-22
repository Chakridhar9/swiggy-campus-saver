from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.preferences import (
    UserPreferenceResponse,
    UserPreferenceUpsertRequest,
)
from app.services.preference_service import (
    get_user_preferences,
    upsert_user_preferences,
)

router = APIRouter()


@router.get(
    "/me",
    response_model=UserPreferenceResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve the authenticated student's food preferences",
)
def read_my_preferences(
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> UserPreferenceResponse:
    return get_user_preferences(db, current_student)


@router.put(
    "/me",
    response_model=UserPreferenceResponse,
    status_code=status.HTTP_200_OK,
    summary="Create or update the authenticated student's food preferences",
)
def update_my_preferences(
    payload: UserPreferenceUpsertRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> UserPreferenceResponse:
    return upsert_user_preferences(db, current_student, payload)
