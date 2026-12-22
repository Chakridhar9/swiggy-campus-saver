import re
from collections.abc import Generator
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.core.security import create_access_token, verify_password
from app.db.init_db import Base
from app.main import app
from app.models.auth_token import AuthToken
from app.models.user import User
from app.services.email_service import email_service

TEST_DATABASE_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DATABASE_URL,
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
        outbox.append(
            {
                "to": to_email,
                "subject": subject,
                "body": body,
                "html_body": html_body or "",
            }
        )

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


def _extract_otp(body: str) -> str:
    match = re.search(r"\b(\d{6})\b", body)
    assert match is not None
    return match.group(1)


def _register_and_verify(
    client: TestClient,
    sent_emails: list[dict[str, str]],
    email: str = "student@campus.edu",
    password: str = "CampusPass123",
) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Campus Student",
            "email": email,
            "password": password,
            "confirm_password": password,
        },
    )
    assert res.status_code == 201
    otp = _extract_otp(sent_emails[-1]["body"])
    verify_res = client.post(
        "/api/v1/auth/verify-email",
        json={"email": email, "otp": otp},
    )
    assert verify_res.status_code == 200


def test_successful_registration_and_password_hashing(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Aarav Sharma",
            "email": "Aarav@Campus.edu",
            "password": "StrongPassword123",
            "confirm_password": "StrongPassword123",
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "aarav@campus.edu"
    assert data["user"]["is_active"] is True
    assert data["user"]["is_email_verified"] is False
    assert "hashed_password" not in data["user"]
    assert "access_token" not in data

    user = db_session.scalar(
        select(User).where(User.email == "aarav@campus.edu")
    )
    assert user is not None
    assert user.hashed_password.startswith("$argon2")
    assert verify_password("StrongPassword123", user.hashed_password)
    assert len(sent_emails) == 1

    token_row = db_session.scalar(
        select(AuthToken).where(AuthToken.user_id == user.id)
    )
    assert token_row is not None
    otp = _extract_otp(sent_emails[0]["body"])
    assert token_row.token_hash != otp


def test_duplicate_email_registration(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    payload = {
        "full_name": "Student One",
        "email": "dup@campus.edu",
        "password": "StrongPassword123",
        "confirm_password": "StrongPassword123",
    }
    first = client.post("/api/v1/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post("/api/v1/auth/register", json=payload)
    assert second.status_code == 409


def test_invalid_email_and_weak_password(db_session: Session) -> None:
    client = TestClient(app)
    bad_email = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Student",
            "email": "not-an-email",
            "password": "StrongPassword123",
            "confirm_password": "StrongPassword123",
        },
    )
    assert bad_email.status_code == 422

    weak_pw = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Student",
            "email": "valid@campus.edu",
            "password": "weak",
            "confirm_password": "weak",
        },
    )
    assert weak_pw.status_code == 422


def test_otp_expiry_incorrect_and_reuse(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "OTP Student",
            "email": "otp@campus.edu",
            "password": "StrongPassword123",
            "confirm_password": "StrongPassword123",
        },
    )
    otp = _extract_otp(sent_emails[-1]["body"])

    wrong = client.post(
        "/api/v1/auth/verify-email",
        json={"email": "otp@campus.edu", "otp": "000000" if otp != "000000" else "111111"},
    )
    assert wrong.status_code == 400

    success = client.post(
        "/api/v1/auth/verify-email",
        json={"email": "otp@campus.edu", "otp": otp},
    )
    assert success.status_code == 200

    reused = client.post(
        "/api/v1/auth/verify-email",
        json={"email": "otp@campus.edu", "otp": otp},
    )
    assert reused.status_code == 200  # already verified user is idempotent

    # Test expired OTP directly
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Expired OTP Student",
            "email": "expired@campus.edu",
            "password": "StrongPassword123",
            "confirm_password": "StrongPassword123",
        },
    )
    expired_otp = _extract_otp(sent_emails[-1]["body"])
    user = db_session.scalar(
        select(User).where(User.email == "expired@campus.edu")
    )
    assert user is not None
    token_row = db_session.scalar(
        select(AuthToken).where(AuthToken.user_id == user.id)
    )
    assert token_row is not None
    token_row.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.commit()

    expired_res = client.post(
        "/api/v1/auth/verify-email",
        json={"email": "expired@campus.edu", "otp": expired_otp},
    )
    assert expired_res.status_code == 400


def test_login_flows_and_me_endpoint(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)

    # Unverified login rejected
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Unverified",
            "email": "unverified@campus.edu",
            "password": "StrongPassword123",
            "confirm_password": "StrongPassword123",
        },
    )
    unverified_login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "unverified@campus.edu",
            "password": "StrongPassword123",
        },
    )
    assert unverified_login.status_code == 403

    # Verified login succeeds
    _register_and_verify(
        client, sent_emails, email="login@campus.edu", password="StrongPassword123"
    )
    wrong_pw = client.post(
        "/api/v1/auth/login",
        json={"email": "login@campus.edu", "password": "WrongPassword1"},
    )
    assert wrong_pw.status_code == 401

    ok_login = client.post(
        "/api/v1/auth/login",
        json={"email": "login@campus.edu", "password": "StrongPassword123"},
    )
    assert ok_login.status_code == 200
    token = ok_login.json()["access_token"]

    me_ok = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_ok.status_code == 200
    assert me_ok.json()["email"] == "login@campus.edu"

    # Invalid JWT rejected
    me_bad = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert me_bad.status_code == 401

    # Expired JWT rejected
    user = db_session.scalar(
        select(User).where(User.email == "login@campus.edu")
    )
    assert user is not None
    expired_jwt, _ = create_access_token(
        subject=str(user.id),
        token_version=user.token_version,
        expires_delta=timedelta(minutes=-5),
    )
    me_expired = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {expired_jwt}"},
    )
    assert me_expired.status_code == 401

    # Inactive account rejected
    user.is_active = False
    db_session.commit()
    inactive_login = client.post(
        "/api/v1/auth/login",
        json={"email": "login@campus.edu", "password": "StrongPassword123"},
    )
    assert inactive_login.status_code == 403


def test_forgot_reset_password_and_session_invalidation(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    _register_and_verify(
        client, sent_emails, email="reset@campus.edu", password="OldPassword123"
    )

    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "reset@campus.edu", "password": "OldPassword123"},
    )
    assert login_res.status_code == 200
    old_token = login_res.json()["access_token"]

    # Non-enumerating forgot-password
    unknown_forgot = client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "nobody@campus.edu"},
    )
    assert unknown_forgot.status_code == 200

    forgot_res = client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "reset@campus.edu"},
    )
    assert forgot_res.status_code == 200
    reset_otp = _extract_otp(sent_emails[-1]["body"])

    reset_res = client.post(
        "/api/v1/auth/reset-password",
        json={
            "email": "reset@campus.edu",
            "otp": reset_otp,
            "new_password": "NewPassword456",
            "confirm_password": "NewPassword456",
        },
    )
    assert reset_res.status_code == 200

    # Reused reset OTP rejected
    reused_reset = client.post(
        "/api/v1/auth/reset-password",
        json={
            "email": "reset@campus.edu",
            "otp": reset_otp,
            "new_password": "AnotherPassword789",
            "confirm_password": "AnotherPassword789",
        },
    )
    assert reused_reset.status_code == 400

    # Old JWT invalidated after password reset
    old_me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {old_token}"},
    )
    assert old_me.status_code == 401

    # Login with new password works, and logout revokes token
    new_login = client.post(
        "/api/v1/auth/login",
        json={"email": "reset@campus.edu", "password": "NewPassword456"},
    )
    assert new_login.status_code == 200
    new_token = new_login.json()["access_token"]

    logout_res = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {new_token}"},
    )
    assert logout_res.status_code == 200

    after_logout_me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {new_token}"},
    )
    assert after_logout_me.status_code == 401
