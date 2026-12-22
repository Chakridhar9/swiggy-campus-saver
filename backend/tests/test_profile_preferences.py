import re
from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.db.init_db import Base
from app.main import app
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


def _create_authenticated_student(
    client: TestClient,
    sent_emails: list[dict[str, str]],
    email: str,
    full_name: str = "Campus Student",
) -> tuple[str, str]:
    password = "CampusPassword123"
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": full_name,
            "email": email,
            "password": password,
            "confirm_password": password,
        },
    )
    assert reg.status_code == 201
    user_id = reg.json()["user"]["id"]

    otp_match = re.search(r"\b(\d{6})\b", sent_emails[-1]["body"])
    assert otp_match is not None
    verify = client.post(
        "/api/v1/auth/verify-email",
        json={"email": email, "otp": otp_match.group(1)},
    )
    assert verify.status_code == 200

    login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert login.status_code == 200
    return login.json()["access_token"], user_id


def test_unauthenticated_profile_and_preferences_rejected(
    db_session: Session,
) -> None:
    client = TestClient(app)
    assert client.get("/api/v1/profile/me").status_code == 401
    assert (
        client.put(
            "/api/v1/profile/me",
            json={
                "college_name": "Campus Tech",
                "course": "B.Tech",
                "branch": "CSE",
                "academic_year": "3rd Year",
            },
        ).status_code
        == 401
    )
    assert client.get("/api/v1/preferences/me").status_code == 401
    assert (
        client.put(
            "/api/v1/preferences/me",
            json={"dietary_preference": "Vegetarian"},
        ).status_code
        == 401
    )


def test_profile_create_retrieve_and_update(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token, user_id = _create_authenticated_student(
        client, sent_emails, "profile@campus.edu"
    )
    headers = {"Authorization": f"Bearer {token}"}

    # Before creation
    empty_res = client.get("/api/v1/profile/me", headers=headers)
    assert empty_res.status_code == 200
    assert empty_res.json()["exists"] is False
    assert empty_res.json()["profile"] is None

    # Create profile
    create_res = client.put(
        "/api/v1/profile/me",
        headers=headers,
        json={
            "college_name": "  National Institute of Tech  ",
            "course": "B.Tech",
            "branch": "Computer Science",
            "academic_year": "3rd Year",
            "phone_number": "+91 98765 43210",
        },
    )
    assert create_res.status_code == 200
    created = create_res.json()
    assert created["user_id"] == user_id
    assert created["college_name"] == "National Institute of Tech"
    assert "hashed_password" not in created

    # Retrieve profile
    get_res = client.get("/api/v1/profile/me", headers=headers)
    assert get_res.status_code == 200
    assert get_res.json()["exists"] is True
    assert get_res.json()["profile"]["branch"] == "Computer Science"

    # Update profile (upsert without duplicates)
    update_res = client.put(
        "/api/v1/profile/me",
        headers=headers,
        json={
            "college_name": "National Institute of Tech",
            "course": "B.Tech",
            "branch": "Data Science",
            "academic_year": "4th Year",
            "phone_number": None,
        },
    )
    assert update_res.status_code == 200
    assert update_res.json()["branch"] == "Data Science"
    assert update_res.json()["academic_year"] == "4th Year"
    assert update_res.json()["phone_number"] is None


def test_preferences_create_retrieve_update_and_validation(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token, user_id = _create_authenticated_student(
        client, sent_emails, "prefs@campus.edu"
    )
    headers = {"Authorization": f"Bearer {token}"}

    # Default response before saving
    default_res = client.get("/api/v1/preferences/me", headers=headers)
    assert default_res.status_code == 200
    assert default_res.json()["is_default"] is True
    assert default_res.json()["dietary_preference"] == "No Preference"

    # Invalid meal price & delivery time rejected
    bad_price = client.put(
        "/api/v1/preferences/me",
        headers=headers,
        json={"dietary_preference": "Vegetarian", "max_meal_price": -50},
    )
    assert bad_price.status_code == 422

    bad_delivery = client.put(
        "/api/v1/preferences/me",
        headers=headers,
        json={"dietary_preference": "Vegetarian", "max_delivery_time": 2},
    )
    assert bad_delivery.status_code == 422

    # Create preferences
    create_res = client.put(
        "/api/v1/preferences/me",
        headers=headers,
        json={
            "dietary_preference": "Vegetarian",
            "favorite_cuisines": ["South Indian", "North Indian", "south indian"],
            "preferred_meal_categories": ["Breakfast", "Lunch"],
            "max_meal_price": 150,
            "max_delivery_time": 30,
        },
    )
    assert create_res.status_code == 200
    created = create_res.json()
    assert created["user_id"] == user_id
    assert created["is_default"] is False
    assert created["favorite_cuisines"] == ["South Indian", "North Indian"]
    assert float(created["max_meal_price"]) == 150.0
    assert created["max_delivery_time"] == 30

    # Update & retrieve
    update_res = client.put(
        "/api/v1/preferences/me",
        headers=headers,
        json={
            "dietary_preference": "Vegan",
            "favorite_cuisines": ["Chinese", "Indian"],
            "preferred_meal_categories": ["Dinner"],
            "max_meal_price": 180,
            "max_delivery_time": 25,
        },
    )
    assert update_res.status_code == 200

    get_res = client.get("/api/v1/preferences/me", headers=headers)
    assert get_res.status_code == 200
    assert get_res.json()["dietary_preference"] == "Vegan"
    assert get_res.json()["preferred_meal_categories"] == ["Dinner"]


def test_student_isolation_between_accounts(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token_a, user_a_id = _create_authenticated_student(
        client, sent_emails, "student_a@campus.edu", "Student A"
    )
    token_b, user_b_id = _create_authenticated_student(
        client, sent_emails, "student_b@campus.edu", "Student B"
    )

    client.put(
        "/api/v1/profile/me",
        headers={"Authorization": f"Bearer {token_a}"},
        json={
            "college_name": "College A",
            "course": "B.Tech",
            "branch": "CSE",
            "academic_year": "2nd Year",
        },
    )
    client.put(
        "/api/v1/preferences/me",
        headers={"Authorization": f"Bearer {token_a}"},
        json={"dietary_preference": "Vegan", "max_meal_price": 120},
    )

    # Student B does not see Student A's profile or preferences
    b_profile = client.get(
        "/api/v1/profile/me",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert b_profile.status_code == 200
    assert b_profile.json()["exists"] is False

    b_prefs = client.get(
        "/api/v1/preferences/me",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert b_prefs.status_code == 200
    assert b_prefs.json()["user_id"] == user_b_id
    assert b_prefs.json()["user_id"] != user_a_id
    assert b_prefs.json()["is_default"] is True
