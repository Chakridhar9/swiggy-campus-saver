from decimal import Decimal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.food import (
    DishSearchResponse,
    FoodRecommendationsResponse,
    RestaurantMenuResponse,
    RestaurantSearchResponse,
)
from app.services.food_discovery_service import food_discovery_service

router = APIRouter()


@router.get(
    "/restaurants/search",
    response_model=RestaurantSearchResponse,
    status_code=status.HTTP_200_OK,
    summary="Search restaurants via Swiggy Food MCP or demonstration mode",
)
async def search_restaurants(
    query: str = Query(default="", max_length=120),
    latitude: float | None = Query(default=None),
    longitude: float | None = Query(default=None),
    address_id: str | None = Query(default=None, max_length=120),
    next_offset: str | None = Query(default=None, max_length=120),
    current_student: User = Depends(get_current_student),
) -> RestaurantSearchResponse:
    return await food_discovery_service.search_restaurants(
        current_user=current_student,
        query=query,
        latitude=latitude,
        longitude=longitude,
        address_id=address_id,
        next_offset=next_offset,
    )


@router.get(
    "/restaurants/{restaurant_id}/menu",
    response_model=RestaurantMenuResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve a restaurant menu by restaurantId",
)
async def get_restaurant_menu(
    restaurant_id: str,
    latitude: float | None = Query(default=None),
    longitude: float | None = Query(default=None),
    address_id: str | None = Query(default=None, max_length=120),
    next_offset: str | None = Query(default=None, max_length=120),
    current_student: User = Depends(get_current_student),
) -> RestaurantMenuResponse:
    return await food_discovery_service.get_restaurant_menu(
        current_user=current_student,
        restaurant_id=restaurant_id,
        latitude=latitude,
        longitude=longitude,
        address_id=address_id,
        next_offset=next_offset,
    )


@router.get(
    "/dishes/search",
    response_model=DishSearchResponse,
    status_code=status.HTTP_200_OK,
    summary="Search dishes across restaurants",
)
async def search_dishes(
    query: str = Query(default="", max_length=120),
    latitude: float | None = Query(default=None),
    longitude: float | None = Query(default=None),
    address_id: str | None = Query(default=None, max_length=120),
    restaurant_id: str | None = Query(default=None, max_length=120),
    next_offset: str | None = Query(default=None, max_length=120),
    current_student: User = Depends(get_current_student),
) -> DishSearchResponse:
    return await food_discovery_service.search_dishes(
        current_user=current_student,
        query=query,
        latitude=latitude,
        longitude=longitude,
        address_id=address_id,
        restaurant_id=restaurant_id,
        next_offset=next_offset,
    )


@router.get(
    "/discovery/recommendations",
    response_model=FoodRecommendationsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get student-affordability ranked food recommendations",
)
async def get_food_recommendations(
    query: str = Query(default="", max_length=120),
    max_meal_price: Decimal | None = Query(default=None, gt=0),
    dietary_preference: str | None = Query(default=None, max_length=40),
    cuisine: str | None = Query(default=None, max_length=50),
    latitude: float | None = Query(default=None),
    longitude: float | None = Query(default=None),
    address_id: str | None = Query(default=None, max_length=120),
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> FoodRecommendationsResponse:
    return await food_discovery_service.get_recommendations(
        db=db,
        current_user=current_student,
        query=query,
        max_meal_price=max_meal_price,
        dietary_preference=dietary_preference,
        cuisine=cuisine,
        latitude=latitude,
        longitude=longitude,
        address_id=address_id,
    )
