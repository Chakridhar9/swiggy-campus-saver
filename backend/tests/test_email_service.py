import logging
import smtplib
from pathlib import Path
from unittest.mock import MagicMock

import pytest

from app.core.config import Settings
from app.services import email_service as email_service_module
from app.services.email_service import (
    EmailDeliveryError,
    EmailService,
    build_otp_email_templates,
)


def _smtp_settings(**overrides: object) -> Settings:
    defaults: dict[str, object] = {
        "APP_ENV": "development",
        "DEBUG": True,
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


def test_smtp_configuration_detection() -> None:
    configured = _smtp_settings()
    assert configured.is_smtp_configured is True

    unconfigured = _smtp_settings(SMTP_HOST="", SMTP_FROM_EMAIL="")
    assert unconfigured.is_smtp_configured is False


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


def test_smtp_delivery_success_and_no_log_leakage(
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

    smtp_factory.assert_called_once_with("smtp.gmail.com", 587, timeout=15)
    assert mock_server.ehlo.call_count == 2
    mock_server.starttls.assert_called_once()
    mock_server.login.assert_called_once_with(
        "campus-saver-sender@example.com", "test-app-password-secret"
    )
    mock_server.send_message.assert_called_once()

    sent_msg = mock_server.send_message.call_args.args[0]
    assert sent_msg["Subject"] == "Verify your Swiggy Campus Saver account"
    assert sent_msg["To"] == "student@campus.edu"
    assert "Swiggy Campus Saver <campus-saver-sender@example.com>" in sent_msg["From"]
    assert sent_msg.is_multipart()

    assert "123456" not in caplog.text
    assert "test-app-password-secret" not in caplog.text


def test_smtp_connection_failure_raises_without_leaking_credentials(
    monkeypatch: pytest.MonkeyPatch,
    caplog: pytest.LogCaptureFixture,
) -> None:
    settings = _smtp_settings()
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    def _raise_connect(*_args: object, **_kwargs: object) -> None:
        raise smtplib.SMTPConnectError(421, b"Service unavailable")

    monkeypatch.setattr(smtplib, "SMTP", _raise_connect)

    with caplog.at_level(logging.DEBUG):
        with pytest.raises(EmailDeliveryError, match="Unable to deliver email"):
            EmailService().send_email(
                to_email="student@campus.edu",
                subject="Reset your Swiggy Campus Saver password",
                body="Your code is 654321",
            )

    assert "test-app-password-secret" not in caplog.text
    assert "654321" not in caplog.text


def test_dev_outbox_fallback_when_smtp_unconfigured(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    settings = _smtp_settings(SMTP_HOST="", SMTP_FROM_EMAIL="", APP_ENV="development", DEBUG=True)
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


def test_production_unconfigured_smtp_raises_error(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    settings = _smtp_settings(
        APP_ENV="production",
        DEBUG=False,
        JWT_SECRET_KEY="a-very-strong-production-secret-key-32-chars",
        SMTP_HOST="",
        SMTP_FROM_EMAIL="",
    )
    monkeypatch.setattr(email_service_module, "get_settings", lambda: settings)

    with pytest.raises(EmailDeliveryError, match="not configured"):
        EmailService().send_email(
            to_email="student@campus.edu",
            subject="Verify your Swiggy Campus Saver account",
            body="Verification code: 112233",
        )
