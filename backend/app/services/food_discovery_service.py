from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.constants.food_demo_data import DEMO_RESTAURANTS
from app.core.config import get_settings
from app.integrations.swiggy_food.auth import swiggy_oauth_store
from app.integrations.swiggy_food.exceptions import (
    SwiggyMcpAuthError,
    SwiggyMcpTimeoutError,
    SwiggyMcpToolError,
    SwiggyMcpUnavailableError,
)
from app.integrations.swiggy_food.service import SwiggyFoodAdapter
from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.food import (
    DishSearchItem,
    DishSearchResponse,
    FoodRecommendationsResponse,
    MenuCategorySummary,
    MenuItemSummary,
    RestaurantMenuResponse,
    RestaurantSearchResponse,
    RestaurantSummary,
)
from app.services.food_affordability_service import (
    RecommendationCandidate,
    score_and_rank_candidates,
)


def _validate_location_inputs(
    latitude: float | None,
    longitude: float | None,
    address_id: str | None,
    require_for_mcp: bool,
) -> None:
    if (latitude is None) != (longitude is None):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Both latitude and longitude must be provided together.",
        )
    if latitude is not None and (latitude < -90 or latitude > 90):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Latitude must be between -90 and 90.",
        )
    if longitude is not None and (longitude < -180 or longitude > 180):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Longitude must be between -180 and 180.",
        )
    if require_for_mcp and not address_id and latitude is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide either address_id or both latitude and longitude for Swiggy MCP discovery.",
        )


def _translate_mcp_exception(exc: Exception) -> HTTPException:
    if isinstance(exc, SwiggyMcpAuthError):
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
        )
    if isinstance(exc, SwiggyMcpTimeoutError):
        return HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail=str(exc),
        )
    if isinstance(exc, SwiggyMcpToolError):
        return HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        )
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail=str(exc),
    )


class FoodDiscoveryService:
    def __init__(self, adapter: SwiggyFoodAdapter | None = None) -> None:
        self.adapter = adapter or SwiggyFoodAdapter()

    def _get_student_swiggy_token(self, user: User) -> str:
        token = swiggy_oauth_store.get_valid_token(user.id)
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Swiggy OAuth 2.1 session is not connected for this student.",
            )
        return token

    async def search_restaurants(
        self,
        current_user: User,
        query: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        next_offset: str | None = None,
    ) -> RestaurantSearchResponse:
        settings = get_settings()
        is_mcp = settings.FOOD_DISCOVERY_MODE == "swiggy_mcp"
        _validate_location_inputs(
            latitude, longitude, address_id, require_for_mcp=is_mcp
        )

        if is_mcp:
            token = self._get_student_swiggy_token(current_user)
            try:
                return await self.adapter.search_restaurants(
                    access_token=token,
                    query=query,
                    latitude=latitude,
                    longitude=longitude,
                    address_id=address_id,
                    next_offset=next_offset,
                )
            except (
                SwiggyMcpAuthError,
                SwiggyMcpTimeoutError,
                SwiggyMcpToolError,
                SwiggyMcpUnavailableError,
            ) as exc:
                raise _translate_mcp_exception(exc) from exc

        q = query.strip().lower()
        matched = [
            RestaurantSummary(
                restaurant_id=r["restaurant_id"],
                name=r["name"],
                availability_status=r["availability_status"],
                is_open=r["availability_status"] == "OPEN",
                rating=r["rating"],
                distance=r["distance"],
                delivery_time=r["delivery_time"],
                cost_for_two=r["cost_for_two"],
                cuisines=r["cuisines"],
            )
            for r in DEMO_RESTAURANTS
            if not q
            or q in r["name"].lower()
            or any(q in c.lower() for c in r["cuisines"])
        ]

        return RestaurantSearchResponse(
            source="demo",
            is_demo=True,
            query=query,
            items=matched,
            next_offset=None,
            has_more=False,
            notice="Demonstration restaurant data only; does not represent live Swiggy availability.",
        )

    async def get_restaurant_menu(
        self,
        current_user: User,
        restaurant_id: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        next_offset: str | None = None,
    ) -> RestaurantMenuResponse:
        settings = get_settings()
        is_mcp = settings.FOOD_DISCOVERY_MODE == "swiggy_mcp"
        _validate_location_inputs(
            latitude, longitude, address_id, require_for_mcp=is_mcp
        )

        if is_mcp:
            token = self._get_student_swiggy_token(current_user)
            try:
                return await self.adapter.get_restaurant_menu(
                    access_token=token,
                    restaurant_id=restaurant_id,
                    latitude=latitude,
                    longitude=longitude,
                    address_id=address_id,
                    next_offset=next_offset,
                )
            except (
                SwiggyMcpAuthError,
                SwiggyMcpTimeoutError,
                SwiggyMcpToolError,
                SwiggyMcpUnavailableError,
            ) as exc:
                raise _translate_mcp_exception(exc) from exc

        rest = next(
            (r for r in DEMO_RESTAURANTS if r["restaurant_id"] == restaurant_id),
            None,
        )
        if rest is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Demonstration restaurant not found.",
            )

        categories = [
            MenuCategorySummary(
                category_id=cat["category_id"],
                name=cat["name"],
                items=[
                    MenuItemSummary(
                        dish_id=item["dish_id"],
                        name=item["name"],
                        price=item["price"],
                        description=item["description"],
                        is_veg=item["is_veg"],
                        in_stock=item["in_stock"],
                        rating=item["rating"],
                    )
                    for item in cat["items"]
                ],
            )
            for cat in rest["categories"]
        ]

        return RestaurantMenuResponse(
            source="demo",
            is_demo=True,
            restaurant_id=rest["restaurant_id"],
            restaurant_name=rest["name"],
            availability_status=rest["availability_status"],
            categories=categories,
            next_offset=None,
            has_more=False,
        )

    async def search_dishes(
        self,
        current_user: User,
        query: str,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
        restaurant_id: str | None = None,
        next_offset: str | None = None,
    ) -> DishSearchResponse:
        settings = get_settings()
        is_mcp = settings.FOOD_DISCOVERY_MODE == "swiggy_mcp"
        _validate_location_inputs(
            latitude, longitude, address_id, require_for_mcp=is_mcp
        )

        if is_mcp:
            token = self._get_student_swiggy_token(current_user)
            try:
                return await self.adapter.search_menu(
                    access_token=token,
                    query=query,
                    latitude=latitude,
                    longitude=longitude,
                    address_id=address_id,
                    restaurant_id=restaurant_id,
                    next_offset=next_offset,
                )
            except (
                SwiggyMcpAuthError,
                SwiggyMcpTimeoutError,
                SwiggyMcpToolError,
                SwiggyMcpUnavailableError,
            ) as exc:
                raise _translate_mcp_exception(exc) from exc

        q = query.strip().lower()
        items: list[DishSearchItem] = []
        for rest in DEMO_RESTAURANTS:
            if restaurant_id and rest["restaurant_id"] != restaurant_id:
                continue
            for cat in rest["categories"]:
                for item in cat["items"]:
                    if (
                        not q
                        or q in item["name"].lower()
                        or q in (item.get("description") or "").lower()
                        or any(q in c.lower() for c in rest["cuisines"])
                    ):
                        items.append(
                            DishSearchItem(
                                dish_id=item["dish_id"],
                                name=item["name"],
                                restaurant_id=rest["restaurant_id"],
                                restaurant_name=rest["name"],
                                price=item["price"],
                                description=item["description"],
                                is_veg=item["is_veg"],
                                in_stock=item["in_stock"],
                                rating=item["rating"],
                            )
                        )

        return DishSearchResponse(
            source="demo",
            is_demo=True,
            query=query,
            items=items,
            next_offset=None,
            has_more=False,
        )

    async def get_recommendations(
        self,
        db: Session,
        current_user: User,
        query: str = "",
        max_meal_price: Decimal | None = None,
        dietary_preference: str | None = None,
        cuisine: str | None = None,
        latitude: float | None = None,
        longitude: float | None = None,
        address_id: str | None = None,
    ) -> FoodRecommendationsResponse:
        settings = get_settings()
        is_mcp = settings.FOOD_DISCOVERY_MODE == "swiggy_mcp"
        _validate_location_inputs(
            latitude, longitude, address_id, require_for_mcp=is_mcp
        )

        pref = db.scalar(
            select(UserPreference).where(UserPreference.user_id == current_user.id)
        )
        effective_max_price = (
            max_meal_price
            if max_meal_price is not None
            else (
                Decimal(str(pref.max_meal_price))
                if pref and pref.max_meal_price is not None
                else None
            )
        )
        effective_dietary = (
            dietary_preference
            if dietary_preference is not None
            else (pref.dietary_preference if pref else "No Preference")
        )
        effective_cuisines = (
            [cuisine]
            if cuisine
            else (pref.favorite_cuisines if pref else [])
        )

        candidates: list[RecommendationCandidate] = []
        if is_mcp:
            dish_res = await self.search_dishes(
                current_user=current_user,
                query=query or (effective_cuisines[0] if effective_cuisines else "meals"),
                latitude=latitude,
                longitude=longitude,
                address_id=address_id,
            )
            for item in dish_res.items:
                candidates.append(
                    RecommendationCandidate(
                        item_id=item.dish_id,
                        name=item.name,
                        restaurant_id=item.restaurant_id or "unknown",
                        restaurant_name=item.restaurant_name or "Swiggy Restaurant",
                        availability_status="OPEN" if item.in_stock else "UNAVAILABLE",
                        cuisines=effective_cuisines,
                        is_veg=item.is_veg,
                        item_price=item.price,
                        cost_for_two=None,
                        rating=item.rating,
                        delivery_time=None,
                    )
                )
        else:
            q = query.strip().lower()
            for rest in DEMO_RESTAURANTS:
                for cat in rest["categories"]:
                    for item in cat["items"]:
                        if q and q not in item["name"].lower() and not any(
                            q in c.lower() for c in rest["cuisines"]
                        ):
                            continue
                        candidates.append(
                            RecommendationCandidate(
                                item_id=item["dish_id"],
                                name=item["name"],
                                restaurant_id=rest["restaurant_id"],
                                restaurant_name=rest["name"],
                                availability_status=rest["availability_status"],
                                cuisines=rest["cuisines"],
                                is_veg=item["is_veg"],
                                item_price=item["price"],
                                cost_for_two=rest["cost_for_two"],
                                rating=item["rating"],
                                delivery_time=rest["delivery_time"],
                            )
                        )

        ranked = score_and_rank_candidates(
            candidates=candidates,
            max_meal_price=effective_max_price,
            dietary_preference=effective_dietary,
            favorite_cuisines=effective_cuisines,
        )

        # Filter to dietary match & affordable items when budget is specified
        if effective_max_price is not None:
            affordable_only = [
                r
                for r in ranked
                if r.affordability_status == "affordable"
                and r.availability_status.upper() == "OPEN"
            ]
            if not affordable_only:
                return FoodRecommendationsResponse(
                    source="swiggy_mcp" if is_mcp else "demo",
                    is_demo=not is_mcp,
                    applied_max_meal_price=effective_max_price,
                    applied_dietary_preference=effective_dietary,
                    applied_cuisines=effective_cuisines,
                    items=[],
                    message=f"No open meal options found within ₹{effective_max_price}.",
                )
            ranked = affordable_only

        return FoodRecommendationsResponse(
            source="swiggy_mcp" if is_mcp else "demo",
            is_demo=not is_mcp,
            applied_max_meal_price=effective_max_price,
            applied_dietary_preference=effective_dietary,
            applied_cuisines=effective_cuisines,
            items=ranked,
            message=(
                "Ranked recommendations generated from Swiggy Food MCP."
                if is_mcp
                else "Ranked recommendations generated from demonstration menu data."
            ),
        )


food_discovery_service = FoodDiscoveryService()
