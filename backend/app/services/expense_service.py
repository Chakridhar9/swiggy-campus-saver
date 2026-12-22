import math
import uuid
from datetime import date
from typing import Literal

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.expense import Expense
from app.models.user import User
from app.schemas.expense import (
    ExpenseCreateRequest,
    ExpenseResponse,
    ExpenseUpdateRequest,
    PaginatedExpensesResponse,
)
from app.services.budget_service import quantize_money


def create_expense(
    db: Session, current_user: User, payload: ExpenseCreateRequest
) -> ExpenseResponse:
    expense = Expense(
        user_id=current_user.id,
        amount=quantize_money(payload.amount),
        category=payload.category,
        description=payload.description,
        merchant_name=payload.merchant_name,
        expense_date=payload.expense_date,
        payment_method=payload.payment_method,
        source="MANUAL",
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return ExpenseResponse.model_validate(expense)


def list_expenses(
    db: Session,
    current_user: User,
    page: int = 1,
    page_size: int = 10,
    start_date: date | None = None,
    end_date: date | None = None,
    category: str | None = None,
    sort_order: Literal["asc", "desc"] = "desc",
    search: str | None = None,
) -> PaginatedExpensesResponse:
    filters = [Expense.user_id == current_user.id]

    if start_date is not None:
        filters.append(Expense.expense_date >= start_date)
    if end_date is not None:
        filters.append(Expense.expense_date <= end_date)
    if category is not None and category.strip():
        filters.append(
            func.lower(Expense.category) == category.strip().lower()
        )
    if search is not None and search.strip():
        pattern = f"%{search.strip()}%"
        filters.append(
            or_(
                Expense.description.ilike(pattern),
                Expense.merchant_name.ilike(pattern),
            )
        )

    total = db.scalar(select(func.count(Expense.id)).where(*filters)) or 0
    total_pages = max(1, math.ceil(total / page_size))

    order_expr = (
        Expense.expense_date.asc()
        if sort_order == "asc"
        else Expense.expense_date.desc()
    )
    rows = db.scalars(
        select(Expense)
        .where(*filters)
        .order_by(order_expr, Expense.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return PaginatedExpensesResponse(
        items=[ExpenseResponse.model_validate(row) for row in rows],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


def _get_owned_expense_or_404(
    db: Session, current_user: User, expense_id: uuid.UUID
) -> Expense:
    expense = db.scalar(
        select(Expense).where(
            Expense.id == expense_id,
            Expense.user_id == current_user.id,
        )
    )
    if expense is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found.",
        )
    return expense


def get_expense_by_id(
    db: Session, current_user: User, expense_id: uuid.UUID
) -> ExpenseResponse:
    expense = _get_owned_expense_or_404(db, current_user, expense_id)
    return ExpenseResponse.model_validate(expense)


def update_expense(
    db: Session,
    current_user: User,
    expense_id: uuid.UUID,
    payload: ExpenseUpdateRequest,
) -> ExpenseResponse:
    expense = _get_owned_expense_or_404(db, current_user, expense_id)
    expense.amount = quantize_money(payload.amount)
    expense.category = payload.category
    expense.description = payload.description
    expense.merchant_name = payload.merchant_name
    expense.expense_date = payload.expense_date
    expense.payment_method = payload.payment_method
    db.commit()
    db.refresh(expense)
    return ExpenseResponse.model_validate(expense)


def delete_expense(
    db: Session, current_user: User, expense_id: uuid.UUID
) -> None:
    expense = _get_owned_expense_or_404(db, current_user, expense_id)
    db.delete(expense)
    db.commit()
