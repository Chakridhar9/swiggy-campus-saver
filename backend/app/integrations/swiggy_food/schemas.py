from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class McpRestaurantRaw(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    name: str
    availabilityStatus: str = "UNAVAILABLE"
    rating: float | None = None
    distance: str | float | None = None
    deliveryTime: str | int | None = None
    costForTwo: str | float | int | None = None
    cuisines: list[str] = Field(default_factory=list)


class McpSearchRestaurantsStructured(BaseModel):
    model_config = ConfigDict(extra="allow")

    restaurants: list[McpRestaurantRaw] = Field(default_factory=list)
    nextOffset: str | int | None = None
    hasMore: bool = False


class McpMenuItemRaw(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    name: str
    price: float | int | str | None = None
    currency: str = "INR"
    description: str | None = None
    isVeg: bool | None = None
    inStock: bool | None = True
    rating: float | None = None
    variants: list[dict[str, Any]] = Field(default_factory=list)
    addons: list[dict[str, Any]] = Field(default_factory=list)
    restaurantId: str | None = None
    restaurantName: str | None = None


class McpMenuCategoryRaw(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str | None = None
    name: str
    items: list[McpMenuItemRaw] = Field(default_factory=list)


class McpGetRestaurantMenuStructured(BaseModel):
    model_config = ConfigDict(extra="allow")

    restaurantId: str | None = None
    restaurantName: str | None = None
    availabilityStatus: str | None = None
    categories: list[McpMenuCategoryRaw] = Field(default_factory=list)
    nextOffset: str | int | None = None
    hasMore: bool = False


class McpSearchMenuStructured(BaseModel):
    model_config = ConfigDict(extra="allow")

    items: list[McpMenuItemRaw] = Field(default_factory=list)
    nextOffset: str | int | None = None
    hasMore: bool = False
