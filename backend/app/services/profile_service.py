from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.student_profile import StudentProfile
from app.models.user import User
from app.schemas.profile import (
    StudentProfileResponse,
    StudentProfileStatusResponse,
    StudentProfileUpsertRequest,
)


def get_student_profile(
    db: Session, current_user: User
) -> StudentProfileStatusResponse:
    profile = db.scalar(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )
    if profile is None:
        return StudentProfileStatusResponse(
            exists=False,
            profile=None,
            message="Student profile has not been created yet.",
        )

    return StudentProfileStatusResponse(
        exists=True,
        profile=StudentProfileResponse.model_validate(profile),
        message="Student profile retrieved successfully.",
    )


def upsert_student_profile(
    db: Session,
    current_user: User,
    payload: StudentProfileUpsertRequest,
) -> StudentProfileResponse:
    profile = db.scalar(
        select(StudentProfile).where(StudentProfile.user_id == current_user.id)
    )

    if profile is None:
        profile = StudentProfile(
            user_id=current_user.id,
            college_name=payload.college_name,
            course=payload.course,
            branch=payload.branch,
            academic_year=payload.academic_year,
            phone_number=payload.phone_number,
        )
        db.add(profile)
    else:
        profile.college_name = payload.college_name
        profile.course = payload.course
        profile.branch = payload.branch
        profile.academic_year = payload.academic_year
        profile.phone_number = payload.phone_number

    db.commit()
    db.refresh(profile)
    return StudentProfileResponse.model_validate(profile)
