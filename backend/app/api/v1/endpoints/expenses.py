import uuid
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.auth import MessageResponse
from app.schemas.expense import (
    ExpenseCreateRequest,
    ExpenseResponse,
    ExpenseUpdateRequest,
    PaginatedExpensesResponse,
)
from app.services.expense_service import (
    create_expense,
    delete_expense,
    get_expense_by_id,
    list_expenses,
    update_expense,
)

router = APIRouter()


@router.post(
    "",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a manual meal expense",
)
def create_student_expense(
    payload: ExpenseCreateRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> ExpenseResponse:
    return create_expense(db, current_student, payload)


@router.get(
    "",
    response_model=PaginatedExpensesResponse,
    status_code=status.HTTP_200_OK,
    summary="List the authenticated student's expenses with pagination and filters",
)
def read_student_expenses(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    category: str | None = Query(default=None),
    sort_order: Literal["asc", "desc"] = Query(default="desc"),
    search: str | None = Query(default=None),
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> PaginatedExpensesResponse:
    return list_expenses(
        db=db,
        current_user=current_student,
        page=page,
        page_size=page_size,
        start_date=start_date,
        end_date=end_date,
        category=category,
        sort_order=sort_order,
        search=search,
    )


@router.get(
    "/{expense_id}",
    response_model=ExpenseResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve one expense belonging to the authenticated student",
)
def read_student_expense(
    expense_id: uuid.UUID,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> ExpenseResponse:
    return get_expense_by_id(db, current_student, expense_id)


@router.put(
    "/{expense_id}",
    response_model=ExpenseResponse,
    status_code=status.HTTP_200_OK,
    summary="Update an existing expense belonging to the authenticated student",
)
def update_student_expense(
    expense_id: uuid.UUID,
    payload: ExpenseUpdateRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> ExpenseResponse:
    return update_expense(db, current_student, expense_id, payload)


@router.delete(
    "/{expense_id}",
    response_model=MessageResponse,
    status_code=status.HTTP_200_OK,
    summary="Delete an expense belonging to the authenticated student",
)
def delete_student_expense(
    expense_id: uuid.UUID,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> MessageResponse:
    delete_expense(db, current_student, expense_id)
    return MessageResponse(message="Expense deleted successfully.")
