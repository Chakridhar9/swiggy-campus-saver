from decimal import Decimal
from typing import Any, Literal

from pydantic import BaseModel, Field


class RestaurantSummary(BaseModel):
    restaurant_id: str
    name: str
    availability_status: str
    is_open: bool
    rating: float | None = None
    distance: str | float | None = None
    delivery_time: str | int | None = None
    cost_for_two: Decimal | None = None
    currency: str = "INR"
    cuisines: list[str] = Field(default_factory=list)


class RestaurantSearchResponse(BaseModel):
    source: Literal["demo", "swiggy_mcp"]
    is_demo: bool
    query: str
    items: list[RestaurantSummary]
    next_offset: str | int | None = None
    has_more: bool = False
    notice: str | None = None


class MenuItemSummary(BaseModel):
    dish_id: str
    name: str
    price: Decimal | None = None
    currency: str = "INR"
    description: str | None = None
    is_veg: bool | None = None
    in_stock: bool = True
    rating: float | None = None
    variants: list[dict[str, Any]] = Field(default_factory=list)
    addons: list[dict[str, Any]] = Field(default_factory=list)


class MenuCategorySummary(BaseModel):
    category_id: str | None = None
    name: str
    items: list[MenuItemSummary] = Field(default_factory=list)


class RestaurantMenuResponse(BaseModel):
    source: Literal["demo", "swiggy_mcp"]
    is_demo: bool
    restaurant_id: str
    restaurant_name: str | None = None
    availability_status: str | None = None
    categories: list[MenuCategorySummary]
    next_offset: str | int | None = None
    has_more: bool = False
    price_disclaimer: str = (
        "Displayed item prices are menu prices only and exclude delivery charges, "
        "taxes, and checkout fees."
    )


class DishSearchItem(BaseModel):
    dish_id: str
    name: str
    restaurant_id: str | None = None
    restaurant_name: str | None = None
    price: Decimal | None = None
    currency: str = "INR"
    description: str | None = None
    is_veg: bool | None = None
    in_stock: bool = True
    rating: float | None = None
    variants: list[dict[str, Any]] = Field(default_factory=list)
    addons: list[dict[str, Any]] = Field(default_factory=list)


class DishSearchResponse(BaseModel):
    source: Literal["demo", "swiggy_mcp"]
    is_demo: bool
    query: str
    items: list[DishSearchItem]
    next_offset: str | int | None = None
    has_more: bool = False
    price_disclaimer: str = (
        "Displayed item prices are menu prices only and exclude delivery charges, "
        "taxes, and checkout fees."
    )


class AffordabilityRecommendationItem(BaseModel):
    item_id: str
    name: str
    restaurant_id: str
    restaurant_name: str
    availability_status: str
    cuisines: list[str] = Field(default_factory=list)
    is_veg: bool | None = None
    item_price: Decimal | None = None
    cost_for_two: Decimal | None = None
    currency: str = "INR"
    rating: float | None = None
    delivery_time: str | int | None = None
    affordability_status: Literal["affordable", "over_budget", "unknown"]
    score: float
    reasons: list[str] = Field(default_factory=list)


class FoodRecommendationsResponse(BaseModel):
    source: Literal["demo", "swiggy_mcp"]
    is_demo: bool
    applied_max_meal_price: Decimal | None = None
    applied_dietary_preference: str
    applied_cuisines: list[str] = Field(default_factory=list)
    items: list[AffordabilityRecommendationItem]
    message: str
    price_disclaimer: str = (
        "Menu prices do not represent final checkout totals including delivery "
        "fees and taxes."
    )
