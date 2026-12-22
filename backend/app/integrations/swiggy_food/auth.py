import base64
import hashlib
import secrets
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone


@dataclass(frozen=True)
class PkcePair:
    code_verifier: str
    code_challenge: str
    code_challenge_method: str = "S256"


@dataclass
class SwiggyOAuthTokenSet:
    access_token: str
    expires_at: datetime
    token_type: str = "Bearer"


def generate_pkce_pair() -> PkcePair:
    """Generate OAuth 2.1 PKCE verifier and S256 challenge."""
    verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    challenge = base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")
    return PkcePair(code_verifier=verifier, code_challenge=challenge)


class SwiggyOAuthSessionStore:
    """
    In-memory per-student Swiggy OAuth token store for local development.
    Tokens are strictly isolated by student_user_id and never stored in
    student_profiles or shared across students.
    """

    def __init__(self) -> None:
        self._tokens: dict[uuid.UUID, SwiggyOAuthTokenSet] = {}

    def set_token(
        self,
        student_user_id: uuid.UUID,
        access_token: str,
        expires_in_seconds: int = 3600,
    ) -> None:
        self._tokens[student_user_id] = SwiggyOAuthTokenSet(
            access_token=access_token,
            expires_at=datetime.now(timezone.utc)
            + timedelta(seconds=expires_in_seconds),
        )

    def get_valid_token(self, student_user_id: uuid.UUID) -> str | None:
        entry = self._tokens.get(student_user_id)
        if entry is None:
            return None
        if entry.expires_at <= datetime.now(timezone.utc):
            self._tokens.pop(student_user_id, None)
            return None
        return entry.access_token

    def clear_token(self, student_user_id: uuid.UUID) -> None:
        self._tokens.pop(student_user_id, None)


swiggy_oauth_store = SwiggyOAuthSessionStore()
