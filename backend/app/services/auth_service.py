from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    generate_numeric_otp,
    hash_otp,
    hash_password,
    verify_otp_hash,
    verify_password,
)
from app.models.auth_token import AuthToken
from app.models.user import User
from app.schemas.auth import RegisterRequest
from app.services.email_service import (
    EmailDeliveryError,
    build_otp_email_templates,
    email_service,
)

PURPOSE_EMAIL_VERIFICATION = "email_verification"
PURPOSE_PASSWORD_RESET = "password_reset"


def normalize_email(email: str) -> str:
    return email.strip().lower()


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _issue_otp_for_user(
    db: Session,
    user: User,
    purpose: str,
    enforce_cooldown: bool = True,
) -> None:
    settings = get_settings()
    now = datetime.now(timezone.utc)

    if enforce_cooldown:
        latest_token = db.scalar(
            select(AuthToken)
            .where(
                AuthToken.user_id == user.id,
                AuthToken.purpose == purpose,
            )
            .order_by(AuthToken.created_at.desc())
        )
        if latest_token is not None:
            elapsed = (now - _as_utc(latest_token.created_at)).total_seconds()
            if elapsed < settings.OTP_RESEND_COOLDOWN_SECONDS:
                wait_seconds = int(settings.OTP_RESEND_COOLDOWN_SECONDS - elapsed)
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Please wait {wait_seconds}s before requesting another code.",
                )

    db.execute(
        update(AuthToken)
        .where(
            AuthToken.user_id == user.id,
            AuthToken.purpose == purpose,
            AuthToken.is_used.is_(False),
        )
        .values(is_used=True, used_at=now)
    )

    otp = generate_numeric_otp(6)
    otp_hash = hash_otp(otp=otp, purpose=purpose, user_id=str(user.id))
    expires_at = now + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)

    token_record = AuthToken(
        user_id=user.id,
        purpose=purpose,
        token_hash=otp_hash,
        expires_at=expires_at,
        attempts=0,
        max_attempts=settings.OTP_MAX_ATTEMPTS,
        is_used=False,
    )
    db.add(token_record)
    db.commit()

    subject, body, html_body = build_otp_email_templates(
        purpose=purpose,
        otp=otp,
        expire_minutes=settings.OTP_EXPIRE_MINUTES,
    )
    try:
        email_service.send_email(
            to_email=user.email,
            subject=subject,
            body=body,
            html_body=html_body,
        )
    except EmailDeliveryError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Email delivery service is currently unavailable.",
        ) from exc


def register_student(db: Session, payload: RegisterRequest) -> User:
    normalized_email = normalize_email(str(payload.email))
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    user = User(
        full_name=payload.full_name,
        email=normalized_email,
        hashed_password=hash_password(payload.password),
        is_active=True,
        is_email_verified=False,
        token_version=1,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    _issue_otp_for_user(
        db=db,
        user=user,
        purpose=PURPOSE_EMAIL_VERIFICATION,
        enforce_cooldown=False,
    )
    return user


def send_verification_otp(db: Session, email: str) -> None:
    normalized_email = normalize_email(email)
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not user.is_active or user.is_email_verified:
        return

    _issue_otp_for_user(
        db=db,
        user=user,
        purpose=PURPOSE_EMAIL_VERIFICATION,
        enforce_cooldown=True,
    )


def _consume_otp_token(
    db: Session,
    user: User,
    purpose: str,
    otp: str,
) -> None:
    now = datetime.now(timezone.utc)
    token_record = db.scalar(
        select(AuthToken)
        .where(
            AuthToken.user_id == user.id,
            AuthToken.purpose == purpose,
            AuthToken.is_used.is_(False),
        )
        .order_by(AuthToken.created_at.desc())
    )

    if token_record is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code.",
        )

    if _as_utc(token_record.expires_at) < now:
        token_record.is_used = True
        token_record.used_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Please request a new one.",
        )

    if token_record.attempts >= token_record.max_attempts:
        token_record.is_used = True
        token_record.used_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Maximum verification attempts exceeded. Please request a new code.",
        )

    if not verify_otp_hash(
        otp=otp,
        purpose=purpose,
        user_id=str(user.id),
        expected_hash=token_record.token_hash,
    ):
        token_record.attempts += 1
        if token_record.attempts >= token_record.max_attempts:
            token_record.is_used = True
            token_record.used_at = now
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code.",
        )

    token_record.is_used = True
    token_record.used_at = now
    db.commit()


def verify_email_otp(db: Session, email: str, otp: str) -> None:
    normalized_email = normalize_email(email)
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code.",
        )
    if user.is_email_verified:
        return

    _consume_otp_token(
        db=db,
        user=user,
        purpose=PURPOSE_EMAIL_VERIFICATION,
        otp=otp,
    )
    user.is_email_verified = True
    db.commit()


def authenticate_student(
    db: Session, email: str, password: str
) -> tuple[str, int, User]:
    normalized_email = normalize_email(email)
    user = db.scalar(select(User).where(User.email == normalized_email))

    if user is None or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is inactive.",
        )

    if not user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email address is not verified. Please verify your email first.",
        )

    access_token, expires_in = create_access_token(
        subject=str(user.id),
        token_version=user.token_version,
    )
    return access_token, expires_in, user


def request_password_reset(db: Session, email: str) -> None:
    normalized_email = normalize_email(email)
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not user.is_active:
        return

    _issue_otp_for_user(
        db=db,
        user=user,
        purpose=PURPOSE_PASSWORD_RESET,
        enforce_cooldown=True,
    )


def reset_password_with_otp(
    db: Session, email: str, otp: str, new_password: str
) -> None:
    normalized_email = normalize_email(email)
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code.",
        )

    _consume_otp_token(
        db=db,
        user=user,
        purpose=PURPOSE_PASSWORD_RESET,
        otp=otp,
    )
    user.hashed_password = hash_password(new_password)
    user.token_version += 1
    db.commit()
