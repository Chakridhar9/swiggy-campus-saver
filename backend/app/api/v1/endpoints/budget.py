from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.budget import (
    BudgetResponse,
    BudgetStatusResponse,
    BudgetUpsertRequest,
)
from app.services.budget_service import (
    get_student_budget,
    upsert_student_budget,
)

router = APIRouter()


@router.get(
    "/me",
    response_model=BudgetStatusResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve the authenticated student's current budget and monthly utilisation",
)
def read_my_budget(
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> BudgetStatusResponse:
    return get_student_budget(db, current_student)


@router.put(
    "/me",
    response_model=BudgetResponse,
    status_code=status.HTTP_200_OK,
    summary="Create or update the authenticated student's budget",
)
def update_my_budget(
    payload: BudgetUpsertRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> BudgetResponse:
    return upsert_student_budget(db, current_student, payload)
