import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class BudgetAlertSchema(BaseModel):
    level: Literal["info", "warning", "danger"]
    threshold_percent: int
    title: str
    message: str


class BudgetUpsertRequest(BaseModel):
    monthly_limit: Decimal = Field(gt=0, le=Decimal("1000000.00"))
    daily_limit: Decimal | None = Field(default=None, gt=0, le=Decimal("100000.00"))
    weekly_limit: Decimal | None = Field(default=None, gt=0, le=Decimal("500000.00"))
    currency: str = Field(default="INR", min_length=3, max_length=10)
    start_date: date

    @field_validator("currency")
    @classmethod
    def normalize_currency(cls, value: str) -> str:
        cleaned = value.strip().upper()
        if not cleaned:
            return "INR"
        return cleaned


class BudgetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    monthly_limit: Decimal
    daily_limit: Decimal | None = None
    weekly_limit: Decimal | None = None
    currency: str
    start_date: date
    current_month_spending: Decimal
    remaining_budget: Decimal
    utilisation_percentage: Decimal
    alerts: list[BudgetAlertSchema]
    created_at: datetime
    updated_at: datetime


class BudgetStatusResponse(BaseModel):
    exists: bool
    budget: BudgetResponse | None = None
    message: str
