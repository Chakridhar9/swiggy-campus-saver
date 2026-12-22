from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

AssistantIntentType = Literal[
    "budget_guidance",
    "food_discovery",
    "coupon_optimisation",
    "expense_insights",
    "budget_recommendations",
    "greeting",
    "unsupported",
]


class AssistantConversationTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=1000)

    @field_validator("content")
    @classmethod
    def strip_content(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("History message content cannot be blank.")
        return trimmed


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    history: list[AssistantConversationTurn] = Field(default_factory=list, max_length=10)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    address_id: str | None = Field(default=None, max_length=120)

    @field_validator("message")
    @classmethod
    def strip_message(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed:
            raise ValueError("Message cannot be empty or whitespace.")
        return trimmed


class AssistantFoodItemSchema(BaseModel):
    dish_id: str | None = None
    name: str
    restaurant_id: str
    restaurant_name: str
    price: Decimal | None = None
    rating: float | None = None
    delivery_time: str | int | None = None
    availability_status: str
    affordability_status: str
    is_demo: bool
    source: str


class AssistantCouponItemSchema(BaseModel):
    coupon_code: str
    title: str | None = None
    actual_discount: Decimal
    final_subtotal_after_discount: Decimal
    reason: str
    is_best: bool
    source: str


class AssistantBudgetSummarySchema(BaseModel):
    has_budget: bool
    monthly_limit: Decimal | None = None
    current_month_spending: Decimal | None = None
    remaining_budget: Decimal | None = None
    utilisation_percentage: Decimal | None = None
    recommended_daily_limit: Decimal | None = None


class AssistantChatResponse(BaseModel):
    message: str
    intent: AssistantIntentType
    data_source: str
    supporting_data: dict[str, Any] = Field(default_factory=dict)
    suggestions: list[str] = Field(default_factory=list)
    is_demo: bool
    used_llm: bool
    food_recommendations: list[AssistantFoodItemSchema] = Field(default_factory=list)
    coupon_recommendations: list[AssistantCouponItemSchema] = Field(default_factory=list)
    budget_summary: AssistantBudgetSummarySchema | None = None
    action_route: str | None = None
