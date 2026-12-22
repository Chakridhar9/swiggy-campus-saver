import html
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

import httpx

from app.core.config import Settings, get_settings
from app.core.logging import get_logger

logger = get_logger(__name__)

DEV_OUTBOX_FILE = Path(".dev_otp_outbox.txt")
RESEND_EMAILS_URL = "https://api.resend.com/emails"


class EmailDeliveryError(Exception):
    pass


def build_otp_email_templates(
    purpose: str,
    otp: str,
    expire_minutes: int,
) -> tuple[str, str, str]:
    """Build (subject, plain_text_body, html_body) for OTP emails."""
    if purpose == "password_reset":
        subject = "Reset your Swiggy Campus Saver password"
        heading = "Reset your password"
        purpose_copy = (
            "We received a request to reset the password for your Swiggy Campus Saver "
            "account. Enter the 6-digit code below to choose a new password."
        )
    else:
        subject = "Verify your Swiggy Campus Saver account"
        heading = "Verify your email address"
        purpose_copy = (
            "Enter the 6-digit verification code below to verify your email address and "
            "activate your Swiggy Campus Saver student account."
        )

    safe_otp = html.escape(otp)
    safe_heading = html.escape(heading)
    safe_purpose_copy = html.escape(purpose_copy)

    text_body = (
        f"Swiggy Campus Saver\n"
        f"{heading}\n\n"
        f"{purpose_copy}\n\n"
        f"Your 6-digit verification code: {otp}\n"
        f"Validity: This code is valid for {expire_minutes} minutes.\n\n"
        f"Security notice: Never share this code with anyone. Swiggy Campus Saver "
        f"will never ask you for your OTP.\n"
    )

    html_body = f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{html.escape(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAFAF8;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#282C3F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAFAF8;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#282C3F;padding:20px 24px;">
                <span style="display:inline-block;font-size:18px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">
                  Swiggy <span style="color:#FC8019;">Campus Saver</span>
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 24px;">
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:700;color:#282C3F;">
                  {safe_heading}
                </h1>
                <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#4B5563;">
                  {safe_purpose_copy}
                </p>
                <div style="margin:0 0 20px;padding:18px 16px;background-color:#FAFAF8;border:1px solid #FED7AA;border-radius:12px;text-align:center;">
                  <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#6B7280;margin-bottom:6px;">
                    Verification Code
                  </div>
                  <div style="font-size:32px;font-weight:800;letter-spacing:0.28em;color:#FC8019;">
                    {safe_otp}
                  </div>
                </div>
                <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:#282C3F;">
                  <strong>Validity:</strong> This code expires in {expire_minutes} minutes.
                </p>
                <div style="padding:12px 14px;background-color:#FFF7ED;border-left:4px solid #FC8019;border-radius:8px;font-size:13px;line-height:1.5;color:#7C2D12;">
                  <strong>Security warning:</strong> Never share this OTP with anyone. Swiggy Campus Saver will never call or message you asking for this code.
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px;border-top:1px solid #F3F4F6;font-size:12px;line-height:1.5;color:#6B7280;">
                If you did not request this code, you can safely ignore this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>"""

    return subject, text_body, html_body


def _send_via_resend(
    settings: Settings,
    to_email: str,
    subject: str,
    body: str,
    html_body: str | None,
) -> None:
    payload: dict[str, object] = {
        "from": f"{settings.RESEND_FROM_NAME} <{settings.RESEND_FROM_EMAIL.strip()}>",
        "to": [to_email],
        "subject": subject,
        "text": body,
    }
    if html_body:
        payload["html"] = html_body

    headers = {
        "Authorization": f"Bearer {settings.RESEND_API_KEY.strip()}",
        "Content-Type": "application/json",
    }

    try:
        response = httpx.post(
            RESEND_EMAILS_URL,
            headers=headers,
            json=payload,
            timeout=settings.RESEND_TIMEOUT_SECONDS,
        )
    except httpx.TimeoutException as exc:
        logger.error("Resend email delivery timed out: %s", exc.__class__.__name__)
        raise EmailDeliveryError(
            "Email delivery service timed out. Please try again."
        ) from exc
    except httpx.HTTPError as exc:
        logger.error("Resend email delivery failed: %s", exc.__class__.__name__)
        raise EmailDeliveryError(
            "Unable to deliver email via Resend."
        ) from exc

    if response.status_code < 200 or response.status_code >= 300:
        logger.error(
            "Resend email API rejected request (status=%s).",
            response.status_code,
        )
        raise EmailDeliveryError(
            "Unable to deliver email via Resend."
        )

    try:
        data = response.json()
    except ValueError as exc:
        logger.error("Resend email API returned invalid JSON.")
        raise EmailDeliveryError(
            "Email delivery service returned an invalid response."
        ) from exc

    if not isinstance(data, dict) or not data.get("id"):
        logger.error("Resend email API response missing message id.")
        raise EmailDeliveryError(
            "Email delivery service returned an unexpected response."
        )

    logger.info("OTP email dispatched via Resend.")


def _send_via_smtp(
    settings: Settings,
    to_email: str,
    subject: str,
    body: str,
    html_body: str | None,
) -> None:
    sender_email = (
        settings.SMTP_USERNAME.strip() or settings.SMTP_FROM_EMAIL.strip()
    )
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{sender_email}>"
    msg["To"] = to_email
    msg.set_content(body)
    if html_body:
        msg.add_alternative(html_body, subtype="html")

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=settings.SMTP_TIMEOUT_SECONDS,
        ) as server:
            server.ehlo()
            if settings.SMTP_USE_TLS:
                server.starttls()
                server.ehlo()
            if settings.SMTP_USERNAME and settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(msg)
        logger.info("OTP email dispatched via SMTP.")
    except smtplib.SMTPAuthenticationError as exc:
        logger.error("SMTP authentication failed: %s", exc.__class__.__name__)
        raise EmailDeliveryError(
            "Unable to authenticate with configured SMTP server."
        ) from exc
    except TimeoutError as exc:
        logger.error("SMTP delivery timed out: %s", exc.__class__.__name__)
        raise EmailDeliveryError(
            "SMTP email delivery timed out. Please try again."
        ) from exc
    except Exception as exc:
        logger.error("SMTP delivery failed: %s", exc.__class__.__name__)
        raise EmailDeliveryError(
            "Unable to deliver email via configured SMTP server."
        ) from exc


class EmailService:
    def send_email(
        self,
        to_email: str,
        subject: str,
        body: str,
        html_body: str | None = None,
    ) -> None:
        settings = get_settings()
        is_production = settings.APP_ENV.lower() == "production"
        provider = settings.EMAIL_PROVIDER.lower().strip()

        if is_production:
            if provider == "smtp":
                if not (
                    settings.is_smtp_configured
                    and settings.SMTP_USERNAME.strip()
                    and settings.SMTP_PASSWORD
                ):
                    logger.error(
                        "Production SMTP delivery requires SMTP_HOST, SMTP_USERNAME, and SMTP_PASSWORD."
                    )
                    raise EmailDeliveryError(
                        "Email service is not configured for production."
                    )
                _send_via_smtp(settings, to_email, subject, body, html_body)
                return

            if provider == "resend":
                if not settings.is_resend_configured:
                    logger.error(
                        "Production Resend delivery requires RESEND_API_KEY and RESEND_FROM_EMAIL."
                    )
                    raise EmailDeliveryError(
                        "Email service is not configured for production."
                    )
                _send_via_resend(settings, to_email, subject, body, html_body)
                return

            logger.error("Unsupported EMAIL_PROVIDER in production.")
            raise EmailDeliveryError(
                "Email service is not configured for production."
            )

        if provider == "smtp" and settings.is_smtp_configured:
            _send_via_smtp(settings, to_email, subject, body, html_body)
            return

        if provider == "resend" and settings.is_resend_configured:
            _send_via_resend(settings, to_email, subject, body, html_body)
            return

        if settings.APP_ENV.lower() == "development" and settings.DEBUG:
            timestamp = datetime.now(timezone.utc).isoformat()
            entry = (
                f"[{timestamp}] TO: {to_email} | SUBJECT: {subject}\n"
                f"{body}\n"
                f"{'-' * 60}\n"
            )
            DEV_OUTBOX_FILE.write_text(
                (
                    DEV_OUTBOX_FILE.read_text(encoding="utf-8")
                    if DEV_OUTBOX_FILE.exists()
                    else ""
                )
                + entry,
                encoding="utf-8",
            )
            logger.info(
                "Email provider not configured; wrote local development email to .dev_otp_outbox.txt."
            )
            return

        logger.error("Email delivery attempted without configured email provider.")
        raise EmailDeliveryError(
            "Email service is not configured for this environment."
        )


email_service = EmailService()
