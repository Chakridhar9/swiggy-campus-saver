import logging
import smtplib
from pathlib import Path
from unittest.mock import MagicMock

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.core.config import Settings
from app.db.init_db import Base
from app.main import app
from app.services import email_service as email_service_module
from app.services.email_service import (
    RESEND_EMAILS_URL,
    EmailDeliveryError,
    EmailService,
    build_otp_email_templates,
)


def _resend_settings(**overrides: object) -> Settings:
    defaults: dict[str, object] = {
        "APP_ENV": "production",
        "DEBUG": False,
        "JWT_SECRET_KEY": "a-very-strong-production-secret-key-32-chars",
        "EMAIL_PROVIDER": "resend",
        "RESEND_API_KEY": "re_test_secret_api_key",
        "RESEND_FROM_EMAIL": "onboarding@resend.dev",
        "RESEND_FROM_NAME": "Swiggy Campus Saver",
        "RESEND_TIMEOUT_SECONDS": 10.0,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def _smtp_settings(**overrides: object) -> Settings:
    defaults: dict[str, object] = {
        "APP_ENV": "development",
        "DEBUG": True,
        "EMAIL_PROVIDER": "smtp",
        "SMTP_HOST": "smtp.gmail.com",
        "SMTP_PORT": 587,
        "SMTP_USERNAME": "campus-saver-sender@example.com",
        "SMTP_PASSWORD": "test-app-password-secret",
        "SMTP_FROM_EMAIL": "campus-saver-sender@example.com",
        "SMTP_FROM_NAME": "Swiggy Campus Saver",
        "SMTP_USE_TLS": True,
    }
    defaults.update(overrides)
    return Settings(**defaults)


def test_provider_configuration_detection() -> None:
    resend_cfg = _resend_settings()
    assert resend_cfg.is_resend_configured is True

    resend_unconfigured = _resend_settings(RESEND_API_KEY="", RESEND_FROM_EMAIL="")
    assert resend_unconfigured.is_resend_configured is False

    smtp_cfg = _smtp_settings()
    assert smtp_cfg.is_smtp_configured is True


def test_registration_and_password_reset_templates() -> None:
    reg_subject, reg_text, reg_html = build_otp_email_templates(
        purpose="email_verification",
        otp="482910",
        expire_minutes=5,
    )
    assert reg_subject == "Verify your Swiggy Campus Saver account"
    assert "482910" in reg_text
    assert "5 minutes" in reg_text
    assert "Never share this code" in reg_text
    assert "482910" in reg_html
    assert "#FC8019" in reg_html
    assert "#282C3F" in reg_html

    reset_subject, reset_text, reset_html = build_otp_email_templates(
        purpose="password_reset",
        otp="739204",
        expire_minutes=5,
    )
    assert reset_subject == "Reset your Swiggy Campus Saver password"
    assert "739204" in reset_text
    assert "5 minutes" in reset_text
    assert "739204" in reset_html


def test_resend_delivery_success_and_no_log_leakage(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _resend_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {"id": "email_123456"}
    mock_post = MagicMock(return_value=mock_response)
    monkeypatch.setattr(httpx, "post", mock_post)

    subject, body, html_body = build_otp_email_templates(
        purpose="email_verification",
        otp="123456",
        expire_minutes=5,
    )

    with caplog.at_level(logging.DEBUG):
        EmailService().send_email(
            to_email="owner@example.com",
            subject=subject,
            body=body,
            html_body=html_body,
        )

    mock_post.assert_called_once()
    call_args, call_kwargs = mock_post.call_args
    assert call_args[0] == RESEND_EMAILS_URL
    assert call_kwargs["headers"]["Authorization"] == "Bearer re_test_secret_api_key"
    assert call_kwargs["headers"]["Content-Type"] == "application/json"
    assert call_kwargs["json"]["from"] == "Swiggy Campus Saver <onboarding@resend.dev>"
    assert call_kwargs["json"]["to"] == ["owner@example.com"]
    assert call_kwargs["json"]["subject"] == "Verify your Swiggy Campus Saver account"
    assert "123456" in call_kwargs["json"]["text"]
    assert "123456" in call_kwargs["json"]["html"]
    assert call_kwargs["timeout"] == 10.0

    assert "123456" not in caplog.text
    assert "re_test_secret_api_key" not in caplog.text


def test_resend_rejection_and_timeout_raise_without_leakage(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _resend_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    # 1. Resend 403/422 rejection
    rejected_resp = MagicMock()
    rejected_resp.status_code = 403
    monkeypatch.setattr(httpx, "post", MagicMock(return_value=rejected_resp))

    with caplog.at_level(logging.DEBUG):
        with pytest.raises(EmailDeliveryError, match="Resend"):
            EmailService().send_email(
                to_email="student@example.com",
                subject="Verify your Swiggy Campus Saver account",
                body="Your code is 654321",
            )

    assert "re_test_secret_api_key" not in caplog.text
    assert "654321" not in caplog.text

    # 2. Resend timeout
    def _raise_timeout(*_args: object, **_kwargs: object) -> object:
        raise httpx.TimeoutException("Timed out")

    monkeypatch.setattr(httpx, "post", _raise_timeout)
    with pytest.raises(EmailDeliveryError, match="timed out"):
        EmailService().send_email(
            to_email="student@example.com",
            subject="Reset your Swiggy Campus Saver password",
            body="Your code is 654321",
        )


def test_registration_and_password_reset_use_resend_when_configured(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False, autoflush=False, bind=test_engine
    )

    def _override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = _override_get_db

    settings = _resend_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    dispatched: list[dict[str, object]] = []

    def _mock_post(url: str, headers: dict, json: dict, timeout: float):
        dispatched.append({"url": url, "json": json})
        resp = MagicMock()
        resp.status_code = 200
        resp.json.return_value = {"id": f"msg_{len(dispatched)}"}
        return resp

    monkeypatch.setattr(httpx, "post", _mock_post)

    try:
        client = TestClient(app)
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Resend Student",
                "email": "resend.student@example.com",
                "password": "StrongPassword123",
                "confirm_password": "StrongPassword123",
            },
        )
        assert reg.status_code == 201
        assert len(dispatched) == 1
        assert dispatched[0]["json"]["subject"] == "Verify your Swiggy Campus Saver account"
        assert dispatched[0]["json"]["from"] == "Swiggy Campus Saver <onboarding@resend.dev>"

        forgot = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "resend.student@example.com"},
        )
        assert forgot.status_code == 200
        assert len(dispatched) == 2
        assert dispatched[1]["json"]["subject"] == "Reset your Swiggy Campus Saver password"
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)


def test_local_smtp_fallback_when_enabled_in_development(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _smtp_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    mock_server = MagicMock()
    smtp_cm = MagicMock()
    smtp_cm.__enter__.return_value = mock_server
    smtp_cm.__exit__.return_value = False
    smtp_factory = MagicMock(return_value=smtp_cm)
    monkeypatch.setattr(smtplib, "SMTP", smtp_factory)

    with caplog.at_level(logging.DEBUG):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Verify your Swiggy Campus Saver account",
            body="Your code is 123456",
            html_body="<p>123456</p>",
        )

    smtp_factory.assert_called_once_with("smtp.gmail.com", 587, timeout=15)
    mock_server.starttls.assert_called_once()
    mock_server.login.assert_called_once()
    mock_server.send_message.assert_called_once()
    assert "test-app-password-secret" not in caplog.text
    assert "123456" not in caplog.text


def test_dev_outbox_fallback_when_unconfigured(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    settings = _smtp_settings(
        EMAIL_PROVIDER="resend",
        RESEND_API_KEY="",
        RESEND_FROM_EMAIL="",
        SMTP_HOST="",
        SMTP_FROM_EMAIL="",
        APP_ENV="development",
        DEBUG=True,
    )
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)
    outbox_path = tmp_path / ".dev_otp_outbox.txt"
    monkeypatch.setattr(email_service_module, "DEV_OUTBOX_FILE", outbox_path)

    EmailService().send_email(
        to_email="student@campus.edu",
        subject="Verify your Swiggy Campus Saver account",
        body="Verification code: 918273",
    )

    assert outbox_path.exists()
    content = outbox_path.read_text(encoding="utf-8")
    assert "student@campus.edu" in content
    assert "918273" in content


def test_production_unconfigured_or_smtp_raises_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    unconfigured = _resend_settings(RESEND_API_KEY="", RESEND_FROM_EMAIL="")
    monkeypatch.setattr(email_service_module, "get_settings", lambda: unconfigured)

    with pytest.raises(EmailDeliveryError, match="not configured"):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Verify your Swiggy Campus Saver account",
            body="Verification code: 112233",
        )

    smtp_in_prod = _resend_settings(EMAIL_PROVIDER="smtp")
    monkeypatch.setattr(email_service_module, "get_settings", lambda: smtp_in_prod)

    with pytest.raises(EmailDeliveryError, match="not configured"):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Verify your Swiggy Campus Saver account",
            body="Verification code: 112233",
        )
