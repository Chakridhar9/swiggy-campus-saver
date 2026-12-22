from datetime import date, timedelta
from decimal import Decimal
from typing import Literal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.budget import Budget
from app.models.expense import Expense
from app.models.user import User
from app.schemas.analytics import (
    CategorySpendingItem,
    DailySpendingItem,
    SpendingAnalyticsResponse,
)
from app.services.budget_service import (
    calculate_utilisation_percentage,
    compute_budget_alerts,
    get_app_today,
    get_calendar_month_bounds,
    get_current_month_spending,
    quantize_money,
)


def _resolve_period_bounds(
    period: Literal["daily", "weekly", "monthly"],
    reference_date: date,
) -> tuple[date, date]:
    if period == "daily":
        return reference_date, reference_date
    if period == "weekly":
        # Monday-to-Sunday week containing reference_date
        start = reference_date - timedelta(days=reference_date.weekday())
        end = start + timedelta(days=6)
        return start, end
    return get_calendar_month_bounds(reference_date)


def get_spending_analytics(
    db: Session,
    current_user: User,
    period: Literal["daily", "weekly", "monthly"] = "monthly",
    reference_date: date | None = None,
) -> SpendingAnalyticsResponse:
    today = reference_date or get_app_today()
    start_date, end_date = _resolve_period_bounds(period, today)

    period_filters = [
        Expense.user_id == current_user.id,
        Expense.expense_date >= start_date,
        Expense.expense_date <= end_date,
    ]

    agg_row = db.execute(
        select(
            func.coalesce(func.sum(Expense.amount), 0),
            func.count(Expense.id),
        ).where(*period_filters)
    ).one()

    total_spending = quantize_money(Decimal(str(agg_row[0] or 0)))
    expense_count = int(agg_row[1] or 0)
    average_expense = (
        quantize_money(total_spending / Decimal(expense_count))
        if expense_count > 0
        else Decimal("0.00")
    )

    category_rows = db.execute(
        select(
            Expense.category,
            func.coalesce(func.sum(Expense.amount), 0),
            func.count(Expense.id),
        )
        .where(*period_filters)
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
    ).all()

    category_breakdown = [
        CategorySpendingItem(
            category=row[0],
            total_amount=quantize_money(Decimal(str(row[1] or 0))),
            expense_count=int(row[2] or 0),
        )
        for row in category_rows
    ]

    daily_rows = db.execute(
        select(
            Expense.expense_date,
            func.coalesce(func.sum(Expense.amount), 0),
            func.count(Expense.id),
        )
        .where(*period_filters)
        .group_by(Expense.expense_date)
        .order_by(Expense.expense_date.asc())
    ).all()

    daily_breakdown = [
        DailySpendingItem(
            expense_date=row[0],
            total_amount=quantize_money(Decimal(str(row[1] or 0))),
            expense_count=int(row[2] or 0),
        )
        for row in daily_rows
    ]

    budget = db.scalar(select(Budget).where(Budget.user_id == current_user.id))
    monthly_budget_limit: Decimal | None = None
    remaining_monthly_budget: Decimal | None = None
    budget_utilisation_percentage: Decimal | None = None
    alerts = []

    if budget is not None:
        monthly_budget_limit = quantize_money(Decimal(str(budget.monthly_limit)))
        current_month_spent = (
            total_spending
            if period == "monthly"
            else get_current_month_spending(db, current_user.id, today)
        )
        remaining_monthly_budget = quantize_money(
            monthly_budget_limit - current_month_spent
        )
        budget_utilisation_percentage = calculate_utilisation_percentage(
            monthly_budget_limit, current_month_spent
        )
        alerts = compute_budget_alerts(monthly_budget_limit, current_month_spent)

    return SpendingAnalyticsResponse(
        period=period,
        start_date=start_date,
        end_date=end_date,
        total_spending=total_spending,
        expense_count=expense_count,
        average_expense=average_expense,
        category_breakdown=category_breakdown,
        daily_breakdown=daily_breakdown,
        monthly_budget_limit=monthly_budget_limit,
        remaining_monthly_budget=remaining_monthly_budget,
        budget_utilisation_percentage=budget_utilisation_percentage,
        alerts=alerts,
    )
