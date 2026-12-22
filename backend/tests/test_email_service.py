import logging
import smtplib
from pathlib import Path
from unittest.mock import MagicMock

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.dependencies import get_db
from app.core.config import Settings
from app.db.init_db import Base
from app.main import app
from app.services import auth_service as auth_service_module
from app.services import email_service as email_service_module
from app.services.email_service import (
    RESEND_EMAILS_URL,
    EmailDeliveryError,
    EmailService,
    build_otp_email_templates,
)


def _maileroo_prod_settings(**overrides: object) -> Settings:
    defaults: dict[str, object] = {
        "APP_ENV": "production",
        "DEBUG": False,
        "JWT_SECRET_KEY": "a-very-strong-production-secret-key-32-chars",
        "EMAIL_PROVIDER": "smtp",
        "SMTP_HOST": "smtp.maileroo.com",
        "SMTP_PORT": 587,
        "SMTP_USERNAME": "noreply@campus-saver.maileroo.org",
        "SMTP_PASSWORD": "maileroo-secret-password",
        "SMTP_FROM_EMAIL": "different-alias@example.com",
        "SMTP_FROM_NAME": "Swiggy Campus Saver",
        "SMTP_USE_TLS": True,
        "SMTP_TIMEOUT_SECONDS": 12.0,
    }
    defaults.update(overrides)
    return Settings(**defaults)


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


def test_provider_configuration_detection() -> None:
    smtp_cfg = _maileroo_prod_settings()
    assert smtp_cfg.is_smtp_configured is True

    smtp_unconfigured = _maileroo_prod_settings(
        SMTP_HOST="", SMTP_USERNAME="", SMTP_FROM_EMAIL=""
    )
    assert smtp_unconfigured.is_smtp_configured is False

    resend_cfg = _resend_settings()
    assert resend_cfg.is_resend_configured is True

    normalized = _maileroo_prod_settings(EMAIL_PROVIDER=" SMTP ")
    assert normalized.EMAIL_PROVIDER == "smtp"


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


def test_maileroo_smtp_production_success_and_no_log_leakage(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _maileroo_prod_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    mock_server = MagicMock()
    smtp_cm = MagicMock()
    smtp_cm.__enter__.return_value = mock_server
    smtp_cm.__exit__.return_value = False
    smtp_factory = MagicMock(return_value=smtp_cm)
    monkeypatch.setattr(smtplib, "SMTP", smtp_factory)

    subject, body, html_body = build_otp_email_templates(
        purpose="email_verification",
        otp="123456",
        expire_minutes=5,
    )

    with caplog.at_level(logging.DEBUG):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject=subject,
            body=body,
            html_body=html_body,
        )

    smtp_factory.assert_called_once_with("smtp.maileroo.com", 587, timeout=12.0)
    assert mock_server.ehlo.call_count == 2
    mock_server.starttls.assert_called_once()
    mock_server.login.assert_called_once_with(
        "noreply@campus-saver.maileroo.org", "maileroo-secret-password"
    )
    mock_server.send_message.assert_called_once()

    sent_msg = mock_server.send_message.call_args.args[0]
    # Maileroo requires sender to match SMTP_USERNAME
    assert sent_msg["From"] == "Swiggy Campus Saver <noreply@campus-saver.maileroo.org>"
    assert sent_msg["To"] == "student@campus.edu"
    assert sent_msg["Subject"] == "Verify your Swiggy Campus Saver account"
    assert sent_msg.is_multipart()

    assert "maileroo-secret-password" not in caplog.text
    assert "123456" not in caplog.text


def test_maileroo_smtp_auth_failure_and_timeout_without_leakage(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _maileroo_prod_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    # 1. Authentication failure
    auth_fail_server = MagicMock()
    auth_fail_server.login.side_effect = smtplib.SMTPAuthenticationError(
        535, b"Authentication failed"
    )
    auth_cm = MagicMock()
    auth_cm.__enter__.return_value = auth_fail_server
    auth_cm.__exit__.return_value = False
    monkeypatch.setattr(smtplib, "SMTP", MagicMock(return_value=auth_cm))

    with caplog.at_level(logging.DEBUG):
        with pytest.raises(EmailDeliveryError, match="authenticate"):
            EmailService().send_email(
                to_email="student@campus.edu",
                subject="Verify your Swiggy Campus Saver account",
                body="Your code is 654321",
            )

    assert "maileroo-secret-password" not in caplog.text
    assert "654321" not in caplog.text

    # 2. Timeout failure
    def _raise_timeout(*_args: object, **_kwargs: object) -> object:
        raise TimeoutError("SMTP connection timed out")

    monkeypatch.setattr(smtplib, "SMTP", _raise_timeout)
    with pytest.raises(EmailDeliveryError, match="timed out"):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Reset your Swiggy Campus Saver password",
            body="Your code is 654321",
        )


def test_registration_resend_and_password_reset_use_maileroo_smtp(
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

    settings = _maileroo_prod_settings(OTP_RESEND_COOLDOWN_SECONDS=0)
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)
    monkeypatch.setattr(auth_service_module, "get_settings", lambda: settings)

    dispatched_subjects: list[str] = []

    mock_server = MagicMock()

    def _capture_send(msg):
        dispatched_subjects.append(str(msg["Subject"]))

    mock_server.send_message.side_effect = _capture_send
    smtp_cm = MagicMock()
    smtp_cm.__enter__.return_value = mock_server
    smtp_cm.__exit__.return_value = False
    monkeypatch.setattr(smtplib, "SMTP", MagicMock(return_value=smtp_cm))

    try:
        client = TestClient(app)
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": "Maileroo Student",
                "email": "maileroo.student@example.com",
                "password": "StrongPassword123",
                "confirm_password": "StrongPassword123",
            },
        )
        assert reg.status_code == 201

        resend = client.post(
            "/api/v1/auth/send-verification-otp",
            json={"email": "maileroo.student@example.com"},
        )
        assert resend.status_code == 200

        forgot = client.post(
            "/api/v1/auth/forgot-password",
            json={"email": "maileroo.student@example.com"},
        )
        assert forgot.status_code == 200

        assert dispatched_subjects == [
            "Verify your Swiggy Campus Saver account",
            "Verify your Swiggy Campus Saver account",
            "Reset your Swiggy Campus Saver password",
        ]
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)


def test_optional_resend_provider_still_supported(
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

    with caplog.at_level(logging.DEBUG):
        EmailService().send_email(
            to_email="owner@example.com",
            subject="Verify your Swiggy Campus Saver account",
            body="Code: 123456",
            html_body="<p>123456</p>",
        )

    assert mock_post.call_args[0][0] == RESEND_EMAILS_URL
    assert "re_test_secret_api_key" not in caplog.text
    assert "123456" not in caplog.text


def test_dev_outbox_fallback_only_in_development(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    dev_settings = _maileroo_prod_settings(
        APP_ENV="development",
        DEBUG=True,
        EMAIL_PROVIDER="smtp",
        SMTP_HOST="",
        SMTP_USERNAME="",
        SMTP_FROM_EMAIL="",
    )
    monkeypatch.setattr(email_service_module, "get_settings", lambda: dev_settings)
    outbox_path = tmp_path / ".dev_otp_outbox.txt"
    monkeypatch.setattr(email_service_module, "DEV_OUTBOX_FILE", outbox_path)

    EmailService().send_email(
        to_email="student@campus.edu",
        subject="Verify your Swiggy Campus Saver account",
        body="Verification code: 918273",
    )
    assert outbox_path.exists()

    # In production, missing SMTP credentials must raise and never write dev outbox
    prod_unconfigured = _maileroo_prod_settings(SMTP_USERNAME="", SMTP_PASSWORD="")
    monkeypatch.setattr(
        email_service_module, "get_settings", lambda: prod_unconfigured
    )
    with pytest.raises(EmailDeliveryError, match="not configured"):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Verify your Swiggy Campus Saver account",
            body="Verification code: 112233",
        )
