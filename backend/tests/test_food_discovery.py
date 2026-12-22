import re
import uuid
from collections.abc import Generator
from decimal import Decimal
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.core.config import get_settings
from app.db.init_db import Base
from app.integrations.swiggy_food.auth import swiggy_oauth_store
from app.integrations.swiggy_food.exceptions import (
    SwiggyMcpAuthError,
    SwiggyMcpTimeoutError,
    SwiggyMcpToolError,
    SwiggyMcpUnavailableError,
)
from app.main import app
from app.services.email_service import email_service
from app.services.food_affordability_service import (
    RecommendationCandidate,
    score_and_rank_candidates,
)
from app.services.food_discovery_service import food_discovery_service

test_engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine,
)


def _override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture()
def sent_emails(monkeypatch: pytest.MonkeyPatch) -> list[dict[str, str]]:
    outbox: list[dict[str, str]] = []

    def _mock_send_email(
        to_email: str,
        subject: str,
        body: str,
        html_body: str | None = None,
    ) -> None:
        outbox.append({"to": to_email, "subject": subject, "body": body})

    monkeypatch.setattr(email_service, "send_email", _mock_send_email)
    return outbox


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = _override_get_db
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)


def _create_verified_student(
    client: TestClient, sent_emails: list[dict[str, str]], email: str
) -> tuple[str, uuid.UUID]:
    pw = "CampusPass123"
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Discovery Student",
            "email": email,
            "password": pw,
            "confirm_password": pw,
        },
    )
    assert reg.status_code == 201
    user_id = uuid.UUID(reg.json()["user"]["id"])
    otp = re.search(r"\b(\d{6})\b", sent_emails[-1]["body"])
    assert otp is not None
    assert (
        client.post(
            "/api/v1/auth/verify-email",
            json={"email": email, "otp": otp.group(1)},
        ).status_code
        == 200
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": pw},
    )
    assert login.status_code == 200
    return login.json()["access_token"], user_id


def test_unauthenticated_food_discovery_rejected(db_session: Session) -> None:
    client = TestClient(app)
    assert client.get("/api/v1/food/restaurants/search").status_code == 401
    assert client.get("/api/v1/food/restaurants/r1/menu").status_code == 401
    assert client.get("/api/v1/food/dishes/search").status_code == 401
    assert (
        client.get("/api/v1/food/discovery/recommendations").status_code == 401
    )


def test_demo_mode_search_menu_dishes_and_coordinate_validation(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token, _ = _create_verified_student(client, sent_emails, "demo@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Demo restaurant search
    rest_res = client.get(
        "/api/v1/food/restaurants/search?query=South", headers=headers
    )
    assert rest_res.status_code == 200
    rest_data = rest_res.json()
    assert rest_data["source"] == "demo"
    assert rest_data["is_demo"] is True
    assert len(rest_data["items"]) >= 1
    assert rest_data["items"][0]["availability_status"] == "OPEN"
    assert rest_data["items"][0]["is_open"] is True

    # Closed restaurant preserves availability_status
    closed_res = client.get(
        "/api/v1/food/restaurants/search?query=Nizam", headers=headers
    )
    assert closed_res.status_code == 200
    assert closed_res.json()["items"][0]["availability_status"] == "CLOSED"
    assert closed_res.json()["items"][0]["is_open"] is False

    # Demo menu retrieval
    menu_res = client.get(
        "/api/v1/food/restaurants/demo-rest-1/menu", headers=headers
    )
    assert menu_res.status_code == 200
    assert menu_res.json()["is_demo"] is True
    assert len(menu_res.json()["categories"]) >= 1

    # Demo dish search
    dish_res = client.get(
        "/api/v1/food/dishes/search?query=Dosa", headers=headers
    )
    assert dish_res.status_code == 200
    assert dish_res.json()["items"][0]["name"] == "Crispy Masala Dosa"

    # Invalid coordinates rejected
    assert (
        client.get(
            "/api/v1/food/restaurants/search?latitude=12.9", headers=headers
        ).status_code
        == 422
    )
    assert (
        client.get(
            "/api/v1/food/restaurants/search?latitude=95&longitude=77",
            headers=headers,
        ).status_code
        == 422
    )


def test_recommendations_preferences_budget_and_no_results(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token, _ = _create_verified_student(client, sent_emails, "rec@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # Save student preferences
    client.put(
        "/api/v1/preferences/me",
        headers=headers,
        json={
            "dietary_preference": "Vegetarian",
            "favorite_cuisines": ["South Indian"],
            "preferred_meal_categories": ["Breakfast"],
            "max_meal_price": 120,
            "max_delivery_time": 25,
        },
    )

    rec_res = client.get(
        "/api/v1/food/discovery/recommendations", headers=headers
    )
    assert rec_res.status_code == 200
    data = rec_res.json()
    assert data["applied_dietary_preference"] == "Vegetarian"
    assert len(data["items"]) >= 1
    assert all(
        item["affordability_status"] == "affordable" for item in data["items"]
    )
    assert all(item["availability_status"] == "OPEN" for item in data["items"])

    # No affordable results when budget is too low
    none_res = client.get(
        "/api/v1/food/discovery/recommendations?max_meal_price=20",
        headers=headers,
    )
    assert none_res.status_code == 200
    assert none_res.json()["items"] == []
    assert "No open meal options found" in none_res.json()["message"]


def test_affordability_engine_handles_missing_price() -> None:
    candidates = [
        RecommendationCandidate(
            item_id="missing-price",
            name="Mystery Thali",
            restaurant_id="r1",
            restaurant_name="Test Kitchen",
            availability_status="OPEN",
            cuisines=["Indian"],
            is_veg=True,
            item_price=None,
            cost_for_two=Decimal("200.00"),
            rating=4.5,
            delivery_time=20,
        )
    ]
    ranked = score_and_rank_candidates(
        candidates=candidates,
        max_meal_price=Decimal("150.00"),
        dietary_preference="Vegetarian",
        favorite_cuisines=["Indian"],
    )
    assert ranked[0].affordability_status == "unknown"


@pytest.mark.anyio
async def test_mcp_mode_mocked_tools_and_error_handling(
    db_session: Session,
    sent_emails: list[dict[str, str]],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    client = TestClient(app)
    token, user_id = _create_verified_student(
        client, sent_emails, "mcp@campus.edu"
    )
    headers = {"Authorization": f"Bearer {token}"}

    settings = get_settings()
    monkeypatch.setattr(settings, "FOOD_DISCOVERY_MODE", "swiggy_mcp")
    swiggy_oauth_store.set_token(user_id, "mock-swiggy-oauth-token")

    captured_calls: list[tuple[str, dict[str, Any]]] = []

    async def _mock_list_tools(access_token: str) -> list[dict[str, Any]]:
        assert access_token == "mock-swiggy-oauth-token"
        return [
            {"name": "search_restaurants"},
            {"name": "get_restaurant_menu"},
            {"name": "search_menu"},
        ]

    async def _mock_call_tool(
        tool_name: str, arguments: dict[str, Any], access_token: str
    ) -> dict[str, Any]:
        captured_calls.append((tool_name, arguments))
        if tool_name == "search_restaurants":
            return {
                "restaurants": [
                    {
                        "id": "swg-101",
                        "name": "Swiggy Kitchen",
                        "availabilityStatus": "OPEN",
                        "rating": 4.4,
                        "deliveryTime": 25,
                        "costForTwo": "₹300 for two",
                        "cuisines": ["Indian"],
                    },
                    {
                        "id": "swg-102",
                        "name": "Closed Kitchen",
                        "availabilityStatus": "CLOSED",
                    },
                ],
                "nextOffset": "page2",
                "hasMore": True,
            }
        if tool_name == "get_restaurant_menu":
            return {
                "restaurantId": "swg-101",
                "restaurantName": "Swiggy Kitchen",
                "availabilityStatus": "OPEN",
                "categories": [
                    {
                        "id": "cat-1",
                        "name": "Mains",
                        "items": [
                            {
                                "id": "dish-1",
                                "name": "Paneer Bowl",
                                "price": 149,
                                "isVeg": True,
                                "inStock": True,
                            }
                        ],
                    }
                ],
                "nextOffset": "cat2",
                "hasMore": True,
            }
        return {
            "items": [
                {
                    "id": "dish-2",
                    "name": "Veg Biryani",
                    "price": 160,
                    "restaurantId": "swg-101",
                    "restaurantName": "Swiggy Kitchen",
                    "isVeg": True,
                    "inStock": False,
                    "variants": [{"name": "Regular", "price": 160}],
                    "addons": [{"name": "Raita", "price": 25}],
                }
            ],
            "nextOffset": "offset-10",
            "hasMore": True,
        }

    monkeypatch.setattr(
        food_discovery_service.adapter.client, "list_tools", _mock_list_tools
    )
    monkeypatch.setattr(
        food_discovery_service.adapter.client, "call_tool", _mock_call_tool
    )

    tools = await food_discovery_service.adapter.discover_tools(
        "mock-swiggy-oauth-token"
    )
    assert [t["name"] for t in tools] == [
        "search_restaurants",
        "get_restaurant_menu",
        "search_menu",
    ]

    # Restaurant search with coordinates & pagination
    rest_res = client.get(
        "/api/v1/food/restaurants/search?query=Indian&latitude=12.97&longitude=77.59&next_offset=page1",
        headers=headers,
    )
    assert rest_res.status_code == 200
    assert rest_res.json()["source"] == "swiggy_mcp"
    assert rest_res.json()["is_demo"] is False
    assert rest_res.json()["has_more"] is True
    assert rest_res.json()["next_offset"] == "page2"
    assert rest_res.json()["items"][1]["is_open"] is False
    assert captured_calls[0][1]["latitude"] == 12.97

    # Menu retrieval with address_id
    menu_res = client.get(
        "/api/v1/food/restaurants/swg-101/menu?address_id=addr-1",
        headers=headers,
    )
    assert menu_res.status_code == 200
    assert menu_res.json()["categories"][0]["items"][0]["name"] == "Paneer Bowl"

    # Dish search preserving variants/addons/in_stock/pagination
    dish_res = client.get(
        "/api/v1/food/dishes/search?query=Biryani&address_id=addr-1",
        headers=headers,
    )
    assert dish_res.status_code == 200
    dish_item = dish_res.json()["items"][0]
    assert dish_item["in_stock"] is False
    assert len(dish_item["variants"]) == 1
    assert len(dish_item["addons"]) == 1
    assert dish_res.json()["next_offset"] == "offset-10"

    # Error handling: does NOT silently fall back to demo data
    async def _fail_auth(*_args: Any, **_kwargs: Any) -> dict[str, Any]:
        raise SwiggyMcpAuthError("Token expired")

    monkeypatch.setattr(
        food_discovery_service.adapter.client, "call_tool", _fail_auth
    )
    assert (
        client.get(
            "/api/v1/food/restaurants/search?query=Indian&address_id=addr-1",
            headers=headers,
        ).status_code
        == 401
    )

    async def _fail_timeout(*_args: Any, **_kwargs: Any) -> dict[str, Any]:
        raise SwiggyMcpTimeoutError("Timed out")

    monkeypatch.setattr(
        food_discovery_service.adapter.client, "call_tool", _fail_timeout
    )
    assert (
        client.get(
            "/api/v1/food/restaurants/search?query=Indian&address_id=addr-1",
            headers=headers,
        ).status_code
        == 504
    )

    async def _fail_tool(*_args: Any, **_kwargs: Any) -> dict[str, Any]:
        raise SwiggyMcpToolError("Tool error")

    monkeypatch.setattr(
        food_discovery_service.adapter.client, "call_tool", _fail_tool
    )
    assert (
        client.get(
            "/api/v1/food/restaurants/search?query=Indian&address_id=addr-1",
            headers=headers,
        ).status_code
        == 502
    )

    async def _fail_unavail(*_args: Any, **_kwargs: Any) -> dict[str, Any]:
        raise SwiggyMcpUnavailableError("Server unavailable")

    monkeypatch.setattr(
        food_discovery_service.adapter.client, "call_tool", _fail_unavail
    )
    assert (
        client.get(
            "/api/v1/food/restaurants/search?query=Indian&address_id=addr-1",
            headers=headers,
        ).status_code
        == 503
    )

    swiggy_oauth_store.clear_token(user_id)
