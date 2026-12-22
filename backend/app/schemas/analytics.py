from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel

from app.schemas.budget import BudgetAlertSchema


class CategorySpendingItem(BaseModel):
    category: str
    total_amount: Decimal
    expense_count: int


class DailySpendingItem(BaseModel):
    expense_date: date
    total_amount: Decimal
    expense_count: int


class SpendingAnalyticsResponse(BaseModel):
    period: Literal["daily", "weekly", "monthly"]
    start_date: date
    end_date: date
    total_spending: Decimal
    expense_count: int
    average_expense: Decimal
    category_breakdown: list[CategorySpendingItem]
    daily_breakdown: list[DailySpendingItem]
    monthly_budget_limit: Decimal | None = None
    remaining_monthly_budget: Decimal | None = None
    budget_utilisation_percentage: Decimal | None = None
    alerts: list[BudgetAlertSchema]
