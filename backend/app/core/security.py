import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from jwt import InvalidTokenError
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hasher = PasswordHash.recommended()


def hash_password(plain_password: str) -> str:
    return password_hasher.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hasher.verify(plain_password, hashed_password)


def generate_numeric_otp(length: int = 6) -> str:
    return "".join(str(secrets.randbelow(10)) for _ in range(length))


def hash_otp(otp: str, purpose: str, user_id: str) -> str:
    settings = get_settings()
    message = f"{purpose}:{user_id}:{otp}".encode("utf-8")
    key = settings.JWT_SECRET_KEY.encode("utf-8")
    return hmac.new(key, message, hashlib.sha256).hexdigest()


def verify_otp_hash(
    otp: str, purpose: str, user_id: str, expected_hash: str
) -> bool:
    computed = hash_otp(otp=otp, purpose=purpose, user_id=user_id)
    return hmac.compare_digest(computed, expected_hash)


def create_access_token(
    subject: str,
    token_version: int,
    expires_delta: timedelta | None = None,
) -> tuple[str, int]:
    settings = get_settings()
    expire_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES
    delta = expires_delta or timedelta(minutes=expire_minutes)
    now = datetime.now(timezone.utc)
    expire_at = now + delta

    payload: dict[str, Any] = {
        "sub": subject,
        "tv": token_version,
        "iat": now,
        "exp": expire_at,
    }
    encoded = jwt.encode(
        payload,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    return encoded, int(delta.total_seconds())


def decode_access_token(token: str) -> dict[str, Any]:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
        )
        if not payload.get("sub") or payload.get("tv") is None:
            raise InvalidTokenError("Missing required token claims.")
        return payload
    except InvalidTokenError as exc:
        raise ValueError("Invalid or expired access token.") from exc
