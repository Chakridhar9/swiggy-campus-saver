import re
from decimal import Decimal, InvalidOperation
from typing import Any

from app.integrations.swiggy_food.client import SwiggyFoodMcpClient
from app.integrations.swiggy_food.schemas import (
    McpGetRestaurantMenuStructured,
    McpSearchMenuStructured,
    McpSearchRestaurantsStructured,
)
from app.schemas.food import (
    DishSearchItem,
    DishSearchResponse,
    MenuCategorySummary,
    MenuItemSummary,
    RestaurantMenuResponse,
    RestaurantSearchResponse,
    RestaurantSummary,
)


def _parse_decimal(raw: float | int | str | None) -> Decimal | None:
    if raw is None:
        return None
    if isinstance(raw, (int, float)):
        return Decimal(str(raw)).quantize(Decimal("0.01"))
    match = re.search(r"(\d+(?:\.\d+)?)", str(raw))
    if not match:
        return None
    try:
        return Decimal(match.group(1)).quantize(Decimal("0.01"))
    except InvalidOperation:
        return None


def _build_location_args(
    latitude: float | None,
    longitude: float | None,
    address_id: str | None,
) -> dict[str, Any]:
    args: dict[str, Any] = {}
    if address_id:
        args["addressId"] = address_id
    elif latitude is not None and longitude is not None:
        args["latitude"] = latitude
        args["longitude"] = longitude
    return args


class SwiggyFoodAdapter:
    def __init__(self, client: SwiggyFoodMcpClient | None = None) -> None:
        self.client = client or SwiggyFoodMcpClient()

    async def discover_tools(self, access_token: str) -> list[dict[str, Any]]:
        return await self.client.list_tools(access_token)

    async def search_restaurants(
        self,
        access_token: str,
        query: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        next_offset: str | int | None = None,
    ) -> RestaurantSearchResponse:
        args: dict[str, Any] = {
            "query": query,
            **_build_location_args(latitude, longitude, address_id),
        }
        if next_offset is not None:
            args["nextOffset"] = next_offset

        raw = await self.client.call_tool("search_restaurants", args, access_token)
        parsed = McpSearchRestaurantsStructured.model_validate(raw)

        items = [
            RestaurantSummary(
                restaurant_id=r.id,
                name=r.name,
                availability_status=r.availabilityStatus,
                is_open=r.availabilityStatus.upper() == "OPEN",
                rating=r.rating,
                distance=r.distance,
                delivery_time=r.deliveryTime,
                cost_for_two=_parse_decimal(r.costForTwo),
                cuisines=r.cuisines,
            )
            for r in parsed.restaurants
        ]

        return RestaurantSearchResponse(
            source="swiggy_mcp",
            is_demo=False,
            query=query,
            items=items,
            next_offset=parsed.nextOffset,
            has_more=parsed.hasMore,
            notice="Live restaurant data retrieved via Swiggy Food MCP.",
        )

    async def get_restaurant_menu(
        self,
        access_token: str,
        restaurant_id: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        next_offset: str | int | None = None,
    ) -> RestaurantMenuResponse:
        args: dict[str, Any] = {
            "restaurantId": restaurant_id,
            **_build_location_args(latitude, longitude, address_id),
        }
        if next_offset is not None:
            args["nextOffset"] = next_offset

        raw = await self.client.call_tool(
            "get_restaurant_menu", args, access_token
        )
        parsed = McpGetRestaurantMenuStructured.model_validate(raw)

        categories = [
            MenuCategorySummary(
                category_id=cat.id,
                name=cat.name,
                items=[
                    MenuItemSummary(
                        dish_id=item.id,
                        name=item.name,
                        price=_parse_decimal(item.price),
                        currency=item.currency,
                        description=item.description,
                        is_veg=item.isVeg,
                        in_stock=True if item.inStock is None else item.inStock,
                        rating=item.rating,
                        variants=item.variants,
                        addons=item.addons,
                    )
                    for item in cat.items
                ],
            )
            for cat in parsed.categories
        ]

        return RestaurantMenuResponse(
            source="swiggy_mcp",
            is_demo=False,
            restaurant_id=parsed.restaurantId or restaurant_id,
            restaurant_name=parsed.restaurantName,
            availability_status=parsed.availabilityStatus,
            categories=categories,
            next_offset=parsed.nextOffset,
            has_more=parsed.hasMore,
        )

    async def search_menu(
        self,
        access_token: str,
        query: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        restaurant_id: str | None = None,
        next_offset: str | int | None = None,
    ) -> DishSearchResponse:
        args: dict[str, Any] = {
            "query": query,
            **_build_location_args(latitude, longitude, address_id),
        }
        if restaurant_id:
            args["restaurantId"] = restaurant_id
        if next_offset is not None:
            args["nextOffset"] = next_offset

        raw = await self.client.call_tool("search_menu", args, access_token)
        parsed = McpSearchMenuStructured.model_validate(raw)

        items = [
            DishSearchItem(
                dish_id=item.id,
                name=item.name,
                restaurant_id=item.restaurantId,
                restaurant_name=item.restaurantName,
                price=_parse_decimal(item.price),
                currency=item.currency,
                description=item.description,
                is_veg=item.isVeg,
                in_stock=True if item.inStock is None else item.inStock,
                rating=item.rating,
                variants=item.variants,
                addons=item.addons,
            )
            for item in parsed.items
        ]

        return DishSearchResponse(
            source="swiggy_mcp",
            is_demo=False,
            query=query,
            items=items,
            next_offset=parsed.nextOffset,
            has_more=parsed.hasMore,
        )
