from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.profile import (
    StudentProfileResponse,
    StudentProfileStatusResponse,
    StudentProfileUpsertRequest,
)
from app.services.profile_service import (
    get_student_profile,
    upsert_student_profile,
)

router = APIRouter()


@router.get(
    "/me",
    response_model=StudentProfileStatusResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve the authenticated student's profile",
)
def read_my_profile(
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> StudentProfileStatusResponse:
    return get_student_profile(db, current_student)


@router.put(
    "/me",
    response_model=StudentProfileResponse,
    status_code=status.HTTP_200_OK,
    summary="Create or update the authenticated student's profile",
)
def update_my_profile(
    payload: StudentProfileUpsertRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> StudentProfileResponse:
    return upsert_student_profile(db, current_student, payload)
