import uuid
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

ALLOWED_EXPENSE_CATEGORIES = (
    "Breakfast",
    "Lunch",
    "Dinner",
    "Snacks",
    "Beverages",
    "Groceries",
    "Other",
)


def _clean_optional_text(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = " ".join(value.split())
    return cleaned or None


def _normalize_category(value: str) -> str:
    cleaned = " ".join(value.split())
    for allowed in ALLOWED_EXPENSE_CATEGORIES:
        if cleaned.lower() == allowed.lower():
            return allowed
    if len(cleaned) < 2:
        raise ValueError("Category must be at least 2 characters.")
    return cleaned.title()


class ExpenseCreateRequest(BaseModel):
    amount: Decimal = Field(gt=0, le=Decimal("100000.00"))
    category: str = Field(min_length=2, max_length=50)
    description: str | None = Field(default=None, max_length=500)
    merchant_name: str | None = Field(default=None, max_length=160)
    expense_date: date
    payment_method: str | None = Field(default=None, max_length=50)

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        return _normalize_category(value)

    @field_validator("description", "merchant_name", "payment_method")
    @classmethod
    def clean_optional_fields(cls, value: str | None) -> str | None:
        return _clean_optional_text(value)


class ExpenseUpdateRequest(ExpenseCreateRequest):
    pass


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    amount: Decimal
    category: str
    description: str | None = None
    merchant_name: str | None = None
    expense_date: date
    payment_method: str | None = None
    source: str
    created_at: datetime
    updated_at: datetime


class PaginatedExpensesResponse(BaseModel):
    items: list[ExpenseResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
