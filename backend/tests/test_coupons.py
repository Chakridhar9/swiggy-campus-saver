import re
from collections.abc import Generator
from datetime import datetime, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.db.init_db import Base
from app.main import app
from app.models.coupon import Coupon, CouponRedemption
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

IST = ZoneInfo("Asia/Kolkata")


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
    password: str = "CampusPass123",
) -> str:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Campus Student",
            "email": email,
            "password": password,
            "confirm_password": password,
        },
    )
    assert reg.status_code == 201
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
    return str(login.json()["access_token"])


def _make_coupon(
    db: Session,
    *,
    code: str,
    discount_type: str = "FIXED",
    discount_value: Decimal = Decimal("50.00"),
    max_discount_amount: Decimal | None = None,
    min_order_amount: Decimal = Decimal("0.00"),
    is_active: bool = True,
    days_start_offset: int = -1,
    days_expiry_offset: int = 10,
    applicable_restaurant_id: str | None = None,
    applicable_user_id=None,
    usage_limit: int | None = None,
    per_user_usage_limit: int | None = None,
    source: str = "database",
) -> Coupon:
    now = datetime.now(IST)
    coupon = Coupon(
        code=code,
        title=f"Title {code}",
        description=f"Description {code}",
        discount_type=discount_type,
        discount_value=discount_value,
        max_discount_amount=max_discount_amount,
        min_order_amount=min_order_amount,
        start_date=now + timedelta(days=days_start_offset),
        expiry_date=now + timedelta(days=days_expiry_offset),
        is_active=is_active,
        applicable_restaurant_id=applicable_restaurant_id,
        applicable_user_id=applicable_user_id,
        usage_limit=usage_limit,
        per_user_usage_limit=per_user_usage_limit,
        terms_and_restrictions=["Test restriction"],
        source=source,
    )
    db.add(coupon)
    db.commit()
    db.refresh(coupon)
    return coupon


def test_unauthenticated_coupon_endpoints_rejected(db_session: Session) -> None:
    client = TestClient(app)
    assert client.get("/api/v1/coupons").status_code == 401
    assert (
        client.post(
            "/api/v1/coupons/validate",
            json={"coupon_code": "ANY", "cart_subtotal": "200.00"},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/v1/coupons/optimise",
            json={"cart_subtotal": "200.00"},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/v1/coupons/redeem",
            json={"coupon_code": "ANY", "cart_subtotal": "200.00"},
        ).status_code
        == 401
    )
    assert client.get("/api/v1/coupons/redemptions/me").status_code == 401


def test_percentage_fixed_cap_and_decimal_precision(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token = _create_verified_token(client, sent_emails, "calc@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}

    _make_coupon(
        db_session,
        code="PCT20CAP100",
        discount_type="PERCENTAGE",
        discount_value=Decimal("20.00"),
        max_discount_amount=Decimal("100.00"),
    )
    _make_coupon(
        db_session,
        code="FLAT50",
        discount_type="FIXED",
        discount_value=Decimal("50.00"),
    )
    _make_coupon(
        db_session,
        code="PCT15",
        discount_type="PERCENTAGE",
        discount_value=Decimal("15.00"),
    )

    # 20% of 500 = 100 (at cap)
    res_pct = client.post(
        "/api/v1/coupons/validate",
        headers=headers,
        json={"coupon_code": "pct20cap100", "cart_subtotal": "500.00"},
    )
    assert res_pct.status_code == 200
    assert res_pct.json()["actual_discount"] == "100.00"
    assert res_pct.json()["final_subtotal_after_discount"] == "400.00"

    # 20% of 800 = 160, capped at 100
    res_capped = client.post(
        "/api/v1/coupons/validate",
        headers=headers,
        json={"coupon_code": "PCT20CAP100", "cart_subtotal": "800.00"},
    )
    assert res_capped.json()["actual_discount"] == "100.00"
    assert res_capped.json()["final_subtotal_after_discount"] == "700.00"

    # Fixed 50 on 30 subtotal -> capped at 30.00 (never exceeds subtotal)
    res_fixed_cap = client.post(
        "/api/v1/coupons/validate",
        headers=headers,
        json={"coupon_code": "FLAT50", "cart_subtotal": "30.00"},
    )
    assert res_fixed_cap.json()["actual_discount"] == "30.00"
    assert res_fixed_cap.json()["final_subtotal_after_discount"] == "0.00"

    # Decimal precision: 15% of 199.99 = 29.9985 -> 30.00
    res_dec = client.post(
        "/api/v1/coupons/validate",
        headers=headers,
        json={"coupon_code": "PCT15", "cart_subtotal": "199.99"},
    )
    assert res_dec.json()["actual_discount"] == "30.00"
    assert res_dec.json()["final_subtotal_after_discount"] == "169.99"

    # Negative subtotal rejected
    res_neg = client.post(
        "/api/v1/coupons/validate",
        headers=headers,
        json={"coupon_code": "FLAT50", "cart_subtotal": "-10.00"},
    )
    assert res_neg.status_code == 422


def test_validation_rules_and_restrictions(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token_a = _create_verified_token(client, sent_emails, "studenta@campus.edu")
    token_b = _create_verified_token(client, sent_emails, "studentb@campus.edu")
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    user_a = db_session.scalar(select(User).where(User.email == "studenta@campus.edu"))
    assert user_a is not None

    _make_coupon(
        db_session,
        code="MIN250",
        min_order_amount=Decimal("250.00"),
    )
    _make_coupon(
        db_session,
        code="EXPIRED10",
        days_start_offset=-10,
        days_expiry_offset=-1,
    )
    _make_coupon(db_session, code="INACTIVE10", is_active=False)
    _make_coupon(
        db_session,
        code="RESTONLY",
        applicable_restaurant_id="rest_campus_bowl",
    )
    user_only = _make_coupon(
        db_session,
        code="USERAONLY",
        applicable_user_id=user_a.id,
    )

    # Invalid code
    r_missing = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={"coupon_code": "DOESNOTEXIST", "cart_subtotal": "300.00"},
    )
    assert r_missing.status_code == 200
    assert r_missing.json()["is_eligible"] is False
    assert r_missing.json()["eligibility_status"] == "NOT_FOUND"

    # Min order not met
    r_min = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={"coupon_code": "MIN250", "cart_subtotal": "200.00"},
    )
    assert r_min.json()["eligibility_status"] == "MIN_ORDER_NOT_MET"

    # Expired
    r_exp = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={"coupon_code": "EXPIRED10", "cart_subtotal": "300.00"},
    )
    assert r_exp.json()["eligibility_status"] == "EXPIRED"

    # Inactive
    r_inact = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={"coupon_code": "INACTIVE10", "cart_subtotal": "300.00"},
    )
    assert r_inact.json()["eligibility_status"] == "INACTIVE"

    # Restaurant restriction
    r_rest_fail = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={
            "coupon_code": "RESTONLY",
            "cart_subtotal": "300.00",
            "restaurant_id": "other_rest",
        },
    )
    assert r_rest_fail.json()["eligibility_status"] == "RESTAURANT_NOT_APPLICABLE"

    r_rest_ok = client.post(
        "/api/v1/coupons/validate",
        headers=headers_a,
        json={
            "coupon_code": "RESTONLY",
            "cart_subtotal": "300.00",
            "restaurant_id": "rest_campus_bowl",
        },
    )
    assert r_rest_ok.json()["is_eligible"] is True

    # User restriction & isolation
    r_user_b = client.post(
        "/api/v1/coupons/validate",
        headers=headers_b,
        json={"coupon_code": "USERAONLY", "cart_subtotal": "300.00"},
    )
    assert r_user_b.json()["eligibility_status"] == "USER_NOT_APPLICABLE"
    assert client.get(f"/api/v1/coupons/{user_only.id}", headers=headers_b).status_code == 404


def test_optimiser_best_selection_and_tie_breaking(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token = _create_verified_token(client, sent_emails, "opt@campus.edu")
    headers = {"Authorization": f"Bearer {token}"}

    # 50% off but capped at ₹40 -> actual ₹40
    _make_coupon(
        db_session,
        code="BIGPCT50",
        discount_type="PERCENTAGE",
        discount_value=Decimal("50.00"),
        max_discount_amount=Decimal("40.00"),
        source="demo",
    )
    # Flat ₹60 -> actual ₹60 (best monetary savings!)
    _make_coupon(
        db_session,
        code="FLAT60",
        discount_type="FIXED",
        discount_value=Decimal("60.00"),
        source="demo",
    )
    # Equal-discount tie-breaker test: both give ₹60; ALPHA60 beats FLAT60 alphabetically
    _make_coupon(
        db_session,
        code="ALPHA60",
        discount_type="FIXED",
        discount_value=Decimal("60.00"),
        source="demo",
    )
    # Ineligible coupon should never be recommended
    _make_coupon(
        db_session,
        code="HIGHMIN",
        discount_type="FIXED",
        discount_value=Decimal("150.00"),
        min_order_amount=Decimal("1000.00"),
        source="demo",
    )

    res = client.post(
        "/api/v1/coupons/optimise",
        headers=headers,
        json={"cart_subtotal": "300.00"},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["best_coupon"]["coupon_code"] == "ALPHA60"
    assert data["estimated_savings"] == "60.00"
    assert data["final_subtotal_after_discount"] == "240.00"
    assert data["source"] == "demo"
    assert len(data["eligible_coupons"]) == 3
    assert len(data["ineligible_coupons"]) == 1
    assert data["ineligible_coupons"][0]["coupon_code"] == "HIGHMIN"


def test_redemption_usage_limits_and_transaction_rollback(
    db_session: Session, sent_emails: list[dict[str, str]]
) -> None:
    client = TestClient(app)
    token_a = _create_verified_token(client, sent_emails, "redeema@campus.edu")
    token_b = _create_verified_token(client, sent_emails, "redeemb@campus.edu")
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    _make_coupon(
        db_session,
        code="ONCEPERUSER",
        discount_type="FIXED",
        discount_value=Decimal("40.00"),
        min_order_amount=Decimal("100.00"),
        usage_limit=2,
        per_user_usage_limit=1,
    )

    # First redemption by A succeeds
    r1 = client.post(
        "/api/v1/coupons/redeem",
        headers=headers_a,
        json={"coupon_code": "ONCEPERUSER", "cart_subtotal": "200.00"},
    )
    assert r1.status_code == 200
    assert r1.json()["actual_discount"] == "40.00"
    assert r1.json()["final_payable_amount"] == "160.00"

    # Duplicate redemption by A blocked (per_user_usage_limit=1)
    r_dup = client.post(
        "/api/v1/coupons/redeem",
        headers=headers_a,
        json={"coupon_code": "ONCEPERUSER", "cart_subtotal": "200.00"},
    )
    assert r_dup.status_code == 400

    # User B can redeem once (usage_limit=2 reached after B)
    r2 = client.post(
        "/api/v1/coupons/redeem",
        headers=headers_b,
        json={"coupon_code": "ONCEPERUSER", "cart_subtotal": "200.00"},
    )
    assert r2.status_code == 200

    # User C hits overall usage_limit=2
    token_c = _create_verified_token(client, sent_emails, "redeemc@campus.edu")
    r3 = client.post(
        "/api/v1/coupons/redeem",
        headers={"Authorization": f"Bearer {token_c}"},
        json={"coupon_code": "ONCEPERUSER", "cart_subtotal": "200.00"},
    )
    assert r3.status_code == 400
    assert "overall usage limit" in r3.json()["detail"].lower()

    # Redemption history isolation
    hist_a = client.get("/api/v1/coupons/redemptions/me", headers=headers_a)
    assert hist_a.status_code == 200
    assert hist_a.json()["total"] == 1
    assert len(db_session.scalars(select(CouponRedemption)).all()) == 2
