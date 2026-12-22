import re
from collections.abc import Generator
from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.db.init_db import Base
from app.main import app
from app.services.budget_service import get_app_today
from app.services.email_service import email_service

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


def _create_verified_token(
    client: TestClient,
    sent_emails: list[dict[str, str]],
    email: str,
) -> str:
    pw = "CampusPass123"
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Budget Student",
            "email": email,
            "password": pw,
            "confirm_password": pw,
        },
    )
    assert reg.status_code == 201
    otp = re.search(r"\b(\d{6})\b", sent_emails[-1]["body"])
    assert otp is not None
    verify = client.post(
        "/api/v1/auth/verify-email",
        json={"email": email, "otp": otp.group(1)},
    )
    assert verify.status_code == 200
    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": pw},
    )
    assert login.status_code == 200
    return login.json()["access_token"]


def test_unauthenticated_budget_and_expense_rejected(
    db_session: Session,
) -> None:
    client = TestClient(app)
    assert client.get("/api/v1/budget/me").status_code == 401
    assert (
        client.put(
            "/api/v1/budget/me",
            json={"monthly_limit": 4000, "start_date": "2026-12-01"},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/v1/expenses",
            json={
                "amount": 120,
                "category": "Lunch",
                "expense_date": "2026-12-22",
            },
        ).status_code
        == 401
    )
    assert client.get("/api/v1/analytics/spending").status_code == 401


def test_budget_crud_and_alert_thresholds(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token = _create_verified_token(client, sent_emails, "budget@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}
    today = get_app_today()

    # Empty budget initially
    empty = client.get("/api/v1/budget/me", headers=headers)
    assert empty.status_code == 200
    assert empty.json()["exists"] is False

    # Create budget
    created = client.put(
        "/api/v1/budget/me",
        headers=headers,
        json={
            "monthly_limit": "1000.00",
            "daily_limit": "50.00",
            "weekly_limit": "300.00",
            "currency": "inr",
            "start_date": today.replace(day=1).isoformat(),
        },
    )
    assert created.status_code == 200
    assert created.json()["currency"] == "INR"
    assert created.json()["remaining_budget"] == "1000.00"
    assert created.json()["alerts"] == []

    # Invalid negative budget rejected
    bad_budget = client.put(
        "/api/v1/budget/me",
        headers=headers,
        json={"monthly_limit": -500, "start_date": today.isoformat()},
    )
    assert bad_budget.status_code == 422

    # Add 50% expense -> 50% alert
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "500.00",
            "category": "Lunch",
            "expense_date": today.isoformat(),
        },
    )
    b50 = client.get("/api/v1/budget/me", headers=headers).json()["budget"]
    assert b50["alerts"][0]["threshold_percent"] == 50

    # Add 25% -> 75% alert
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "250.00",
            "category": "Dinner",
            "expense_date": today.isoformat(),
        },
    )
    b75 = client.get("/api/v1/budget/me", headers=headers).json()["budget"]
    assert b75["alerts"][0]["threshold_percent"] == 75

    # Add 15% -> 90% alert
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "150.00",
            "category": "Snacks",
            "expense_date": today.isoformat(),
        },
    )
    b90 = client.get("/api/v1/budget/me", headers=headers).json()["budget"]
    assert b90["alerts"][0]["threshold_percent"] == 90

    # Add 200 -> 110% exceeded alert & negative remaining
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "200.00",
            "category": "Dinner",
            "expense_date": today.isoformat(),
        },
    )
    b100 = client.get("/api/v1/budget/me", headers=headers).json()["budget"]
    assert b100["remaining_budget"] == "-100.00"
    assert b100["alerts"][0]["threshold_percent"] == 100

    # Update budget preserves expenses
    updated = client.put(
        "/api/v1/budget/me",
        headers=headers,
        json={
            "monthly_limit": "4000.00",
            "start_date": today.replace(day=1).isoformat(),
        },
    )
    assert updated.status_code == 200
    assert updated.json()["current_month_spending"] == "1100.00"
    assert updated.json()["remaining_budget"] == "2900.00"


def test_expense_crud_pagination_filters_and_isolation(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token_a = _create_verified_token(client, sent_emails, "exp_a@campus.edu")
    token_b = _create_verified_token(client, sent_emails, "exp_b@campus.edu")
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Invalid negative amount rejected
    bad_exp = client.post(
        "/api/v1/expenses",
        headers=headers_a,
        json={
            "amount": "-10.00",
            "category": "Snacks",
            "expense_date": "2026-12-22",
        },
    )
    assert bad_exp.status_code == 422

    # Create 3 expenses for Student A
    d1 = date(2026, 12, 10)
    d2 = date(2026, 12, 15)
    d3 = date(2026, 12, 20)
    e1 = client.post(
        "/api/v1/expenses",
        headers=headers_a,
        json={
            "amount": "120.50",
            "category": "lunch",
            "description": "Veg Rice Bowl",
            "merchant_name": "Campus Bowl",
            "expense_date": d1.isoformat(),
            "payment_method": "UPI",
        },
    )
    assert e1.status_code == 201
    assert e1.json()["category"] == "Lunch"
    assert e1.json()["source"] == "MANUAL"
    exp_id = e1.json()["id"]

    client.post(
        "/api/v1/expenses",
        headers=headers_a,
        json={
            "amount": "80.00",
            "category": "Breakfast",
            "description": "Masala Dosa",
            "merchant_name": "Dakshin Tiffin",
            "expense_date": d2.isoformat(),
        },
    )
    client.post(
        "/api/v1/expenses",
        headers=headers_a,
        json={
            "amount": "200.00",
            "category": "Dinner",
            "description": "Biryani",
            "merchant_name": "Nizam Pot",
            "expense_date": d3.isoformat(),
        },
    )

    # Pagination
    page1 = client.get(
        "/api/v1/expenses?page=1&page_size=2&sort_order=desc",
        headers=headers_a,
    )
    assert page1.status_code == 200
    assert page1.json()["total"] == 3
    assert page1.json()["total_pages"] == 2
    assert len(page1.json()["items"]) == 2
    assert page1.json()["items"][0]["expense_date"] == d3.isoformat()

    # Category + date + search filter
    filtered = client.get(
        "/api/v1/expenses?category=Lunch&start_date=2026-12-01&end_date=2026-12-12&search=Campus",
        headers=headers_a,
    )
    assert filtered.status_code == 200
    assert filtered.json()["total"] == 1
    assert filtered.json()["items"][0]["id"] == exp_id

    # Cross-student isolation (Student B gets 404 on Student A's expense)
    assert (
        client.get(f"/api/v1/expenses/{exp_id}", headers=headers_b).status_code
        == 404
    )
    assert (
        client.put(
            f"/api/v1/expenses/{exp_id}",
            headers=headers_b,
            json={
                "amount": "999.00",
                "category": "Other",
                "expense_date": d1.isoformat(),
            },
        ).status_code
        == 404
    )
    assert (
        client.delete(
            f"/api/v1/expenses/{exp_id}", headers=headers_b
        ).status_code
        == 404
    )

    # Update and delete by owner
    upd = client.put(
        f"/api/v1/expenses/{exp_id}",
        headers=headers_a,
        json={
            "amount": "140.00",
            "category": "Lunch",
            "description": "Updated Bowl",
            "merchant_name": "Campus Bowl",
            "expense_date": d1.isoformat(),
        },
    )
    assert upd.status_code == 200
    assert upd.json()["amount"] == "140.00"

    dele = client.delete(f"/api/v1/expenses/{exp_id}", headers=headers_a)
    assert dele.status_code == 200
    assert (
        client.get(f"/api/v1/expenses/{exp_id}", headers=headers_a).status_code
        == 404
    )


def test_spending_analytics_and_empty_state(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token = _create_verified_token(client, sent_emails, "analytics@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}
    today = get_app_today()

    # Empty state returns zeroes
    empty_res = client.get(
        "/api/v1/analytics/spending?period=monthly", headers=headers
    )
    assert empty_res.status_code == 200
    assert empty_res.json()["total_spending"] == "0.00"
    assert empty_res.json()["expense_count"] == 0
    assert empty_res.json()["average_expense"] == "0.00"
    assert empty_res.json()["category_breakdown"] == []

    # Set budget and add expenses
    client.put(
        "/api/v1/budget/me",
        headers=headers,
        json={
            "monthly_limit": "4000.00",
            "start_date": today.replace(day=1).isoformat(),
        },
    )
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "150.00",
            "category": "Lunch",
            "expense_date": today.isoformat(),
        },
    )
    client.post(
        "/api/v1/expenses",
        headers=headers,
        json={
            "amount": "250.00",
            "category": "Dinner",
            "expense_date": today.isoformat(),
        },
    )
    yesterday = today - timedelta(days=1)
    if yesterday.month == today.month:
        client.post(
            "/api/v1/expenses",
            headers=headers,
            json={
                "amount": "100.00",
                "category": "Lunch",
                "expense_date": yesterday.isoformat(),
            },
        )
        expected_total = "500.00"
        expected_count = 3
        expected_remaining = "3500.00"
    else:
        expected_total = "400.00"
        expected_count = 2
        expected_remaining = "3600.00"

    monthly = client.get(
        "/api/v1/analytics/spending?period=monthly", headers=headers
    )
    assert monthly.status_code == 200
    data = monthly.json()
    assert data["total_spending"] == expected_total
    assert data["expense_count"] == expected_count
    assert data["remaining_monthly_budget"] == expected_remaining

    cat_sum = sum(
        float(item["total_amount"]) for item in data["category_breakdown"]
    )
    assert cat_sum == float(expected_total)

    daily = client.get(
        "/api/v1/analytics/spending?period=daily", headers=headers
    )
    assert daily.status_code == 200
    assert daily.json()["total_spending"] == "400.00"
    assert daily.json()["expense_count"] == 2
