import calendar
from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.budget import Budget
from app.models.expense import Expense
from app.models.user import User
from app.schemas.budget import (
    BudgetAlertSchema,
    BudgetResponse,
    BudgetStatusResponse,
    BudgetUpsertRequest,
)

TWO_PLACES = Decimal("0.01")


def quantize_money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def get_app_today() -> date:
    settings = get_settings()
    return datetime.now(ZoneInfo(settings.APP_TIMEZONE)).date()


def get_calendar_month_bounds(reference_date: date) -> tuple[date, date]:
    last_day = calendar.monthrange(reference_date.year, reference_date.month)[1]
    start = reference_date.replace(day=1)
    end = reference_date.replace(day=last_day)
    return start, end


def calculate_utilisation_percentage(
    monthly_limit: Decimal, total_spent: Decimal
) -> Decimal:
    if monthly_limit <= Decimal("0"):
        return Decimal("0.00")
    pct = (total_spent / monthly_limit) * Decimal("100")
    return quantize_money(pct)


def compute_budget_alerts(
    monthly_limit: Decimal, total_spent: Decimal
) -> list[BudgetAlertSchema]:
    utilisation = calculate_utilisation_percentage(monthly_limit, total_spent)

    if utilisation >= Decimal("100"):
        over_by = quantize_money(total_spent - monthly_limit)
        msg = (
            f"Monthly budget exceeded by ₹{over_by}."
            if over_by > Decimal("0")
            else "You have reached 100% of your monthly budget."
        )
        return [
            BudgetAlertSchema(
                level="danger",
                threshold_percent=100,
                title="Budget Exceeded",
                message=msg,
            )
        ]

    if utilisation >= Decimal("90"):
        return [
            BudgetAlertSchema(
                level="danger",
                threshold_percent=90,
                title="90% Budget Consumed",
                message=f"You have used {utilisation}% of your monthly budget and are approaching your limit.",
            )
        ]

    if utilisation >= Decimal("75"):
        return [
            BudgetAlertSchema(
                level="warning",
                threshold_percent=75,
                title="75% Budget Consumed",
                message=f"You have used {utilisation}% of your monthly budget.",
            )
        ]

    if utilisation >= Decimal("50"):
        return [
            BudgetAlertSchema(
                level="info",
                threshold_percent=50,
                title="50% Budget Consumed",
                message=f"You have used {utilisation}% of your monthly budget.",
            )
        ]

    return []


def get_current_month_spending(
    db: Session, user_id: object, reference_date: date | None = None
) -> Decimal:
    today = reference_date or get_app_today()
    month_start, month_end = get_calendar_month_bounds(today)

    raw_sum = db.scalar(
        select(func.coalesce(func.sum(Expense.amount), 0)).where(
            Expense.user_id == user_id,
            Expense.expense_date >= month_start,
            Expense.expense_date <= month_end,
        )
    )
    return quantize_money(Decimal(str(raw_sum or 0)))


def _build_budget_response(
    db: Session, budget: Budget, reference_date: date | None = None
) -> BudgetResponse:
    spent = get_current_month_spending(db, budget.user_id, reference_date)
    monthly_limit = quantize_money(Decimal(str(budget.monthly_limit)))
    remaining = quantize_money(monthly_limit - spent)
    utilisation = calculate_utilisation_percentage(monthly_limit, spent)
    alerts = compute_budget_alerts(monthly_limit, spent)

    return BudgetResponse(
        id=budget.id,
        user_id=budget.user_id,
        monthly_limit=monthly_limit,
        daily_limit=(
            quantize_money(Decimal(str(budget.daily_limit)))
            if budget.daily_limit is not None
            else None
        ),
        weekly_limit=(
            quantize_money(Decimal(str(budget.weekly_limit)))
            if budget.weekly_limit is not None
            else None
        ),
        currency=budget.currency,
        start_date=budget.start_date,
        current_month_spending=spent,
        remaining_budget=remaining,
        utilisation_percentage=utilisation,
        alerts=alerts,
        created_at=budget.created_at,
        updated_at=budget.updated_at,
    )


def get_student_budget(
    db: Session, current_user: User, reference_date: date | None = None
) -> BudgetStatusResponse:
    budget = db.scalar(select(Budget).where(Budget.user_id == current_user.id))
    if budget is None:
        return BudgetStatusResponse(
            exists=False,
            budget=None,
            message="No monthly budget has been configured yet.",
        )

    return BudgetStatusResponse(
        exists=True,
        budget=_build_budget_response(db, budget, reference_date),
        message="Budget retrieved successfully.",
    )


def upsert_student_budget(
    db: Session,
    current_user: User,
    payload: BudgetUpsertRequest,
    reference_date: date | None = None,
) -> BudgetResponse:
    budget = db.scalar(select(Budget).where(Budget.user_id == current_user.id))

    if budget is None:
        budget = Budget(
            user_id=current_user.id,
            monthly_limit=quantize_money(payload.monthly_limit),
            daily_limit=(
                quantize_money(payload.daily_limit)
                if payload.daily_limit is not None
                else None
            ),
            weekly_limit=(
                quantize_money(payload.weekly_limit)
                if payload.weekly_limit is not None
                else None
            ),
            currency=payload.currency,
            start_date=payload.start_date,
        )
        db.add(budget)
    else:
        budget.monthly_limit = quantize_money(payload.monthly_limit)
        budget.daily_limit = (
            quantize_money(payload.daily_limit)
            if payload.daily_limit is not None
            else None
        )
        budget.weekly_limit = (
            quantize_money(payload.weekly_limit)
            if payload.weekly_limit is not None
            else None
        )
        budget.currency = payload.currency
        budget.start_date = payload.start_date

    db.commit()
    db.refresh(budget)
    return _build_budget_response(db, budget, reference_date)
