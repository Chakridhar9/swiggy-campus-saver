from functools import lru_cache
from typing import List, Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEV_FALLBACK_JWT_SECRET = "dev-only-insecure-secret-change-before-production-32chars"


class Settings(BaseSettings):
    APP_NAME: str = "Swiggy Campus Saver API"
    APP_DESCRIPTION: str = (
        "Backend API foundation for Swiggy Campus Saver student food budget "
        "and savings intelligence."
    )
    APP_VERSION: str = "0.1.0"
    APP_ENV: str = "development"
    DEBUG: bool = True
    APP_TIMEZONE: str = "Asia/Kolkata"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str = (
        "postgresql+psycopg://postgres:password@localhost:5432/swiggy_campus_saver"
    )
    CORS_ORIGINS: str = "http://localhost:5173"

    # JWT Authentication
    JWT_SECRET_KEY: str = _DEV_FALLBACK_JWT_SECRET
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # OTP & Password Reset
    OTP_EXPIRE_MINUTES: int = 5
    OTP_RESEND_COOLDOWN_SECONDS: int = 60
    OTP_MAX_ATTEMPTS: int = 5

    # Email Delivery Provider ("smtp" for Maileroo SMTP, or "resend")
    EMAIL_PROVIDER: Literal["smtp", "resend"] = "smtp"
    RESEND_API_KEY: str = ""
    RESEND_FROM_EMAIL: str = ""
    RESEND_FROM_NAME: str = "Swiggy Campus Saver"
    RESEND_TIMEOUT_SECONDS: float = 15.0

    # Maileroo / SMTP Email Delivery
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    SMTP_FROM_NAME: str = "Swiggy Campus Saver"
    SMTP_USE_TLS: bool = True
    SMTP_TIMEOUT_SECONDS: float = 15.0

    # Food Discovery & Swiggy Food MCP
    FOOD_DISCOVERY_MODE: Literal["demo", "swiggy_mcp"] = "demo"
    SWIGGY_MCP_FOOD_URL: str = "https://mcp.swiggy.com/food"
    SWIGGY_MCP_TIMEOUT_SECONDS: float = 15.0
    SWIGGY_MCP_OAUTH_REDIRECT_URI: str = (
        "http://localhost:8000/api/v1/food/oauth/callback"
    )
    SWIGGY_MCP_CACHE_TTL_SECONDS: int = 120

    # Optional LLM Provider (for natural-language explanation; deterministic fallback when unset)
    LLM_PROVIDER: str = ""
    LLM_API_KEY: str = ""
    LLM_BASE_URL: str = "https://api.openai.com/v1"
    LLM_MODEL: str = "gpt-4o-mini"
    LLM_TIMEOUT_SECONDS: float = 10.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_postgres_url(cls, value: str) -> str:
        trimmed = value.strip()
        if trimmed.startswith("postgres://"):
            trimmed = "postgresql+psycopg://" + trimmed[len("postgres://") :]
        elif trimmed.startswith("postgresql://"):
            trimmed = "postgresql+psycopg://" + trimmed[len("postgresql://") :]

        if not trimmed.startswith("postgresql"):
            raise ValueError(
                "DATABASE_URL must be a valid PostgreSQL connection string."
            )
        return trimmed

    @field_validator("EMAIL_PROVIDER", mode="before")
    @classmethod
    def normalize_email_provider(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("API_V1_PREFIX")
    @classmethod
    def validate_api_prefix(cls, value: str) -> str:
        trimmed = value.strip()
        if not trimmed.startswith("/"):
            return f"/{trimmed}"
        return trimmed

    @model_validator(mode="after")
    def validate_production_security(self) -> "Settings":
        if self.APP_ENV.lower() == "production":
            self.DEBUG = False
            secret = self.JWT_SECRET_KEY.strip()
            if (
                not secret
                or secret == _DEV_FALLBACK_JWT_SECRET
                or "replace-with" in secret.lower()
                or len(secret) < 32
            ):
                raise ValueError(
                    "Production requires a strong JWT_SECRET_KEY of at least 32 characters."
                )
        return self

    def assert_production_runtime_safe(self) -> None:
        if self.APP_ENV.lower() != "production":
            return
        db_lower = self.DATABASE_URL.lower()
        if "localhost" in db_lower or "127.0.0.1" in db_lower:
            raise RuntimeError(
                "Production DATABASE_URL cannot point to localhost or 127.0.0.1."
            )
        if self.FOOD_DISCOVERY_MODE == "swiggy_mcp":
            mcp_uri = self.SWIGGY_MCP_OAUTH_REDIRECT_URI.lower()
            if "localhost" in mcp_uri or "127.0.0.1" in mcp_uri:
                raise RuntimeError(
                    "Production SWIGGY_MCP_OAUTH_REDIRECT_URI cannot use localhost."
                )

    @property
    def is_resend_configured(self) -> bool:
        return bool(
            self.RESEND_API_KEY.strip()
            and self.RESEND_FROM_EMAIL.strip()
        )

    @property
    def is_smtp_configured(self) -> bool:
        return bool(
            self.SMTP_HOST.strip()
            and (self.SMTP_USERNAME.strip() or self.SMTP_FROM_EMAIL.strip())
        )

    @property
    def cors_origins_list(self) -> List[str]:
        origins = [
            origin.strip()
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]
        if self.APP_ENV.lower() == "production":
            origins = [o for o in origins if o != "*"]
        return origins


@lru_cache
def get_settings() -> Settings:
    return Settings()
