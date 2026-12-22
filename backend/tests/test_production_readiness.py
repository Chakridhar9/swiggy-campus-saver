import pytest

from app.core.config import Settings


def test_neon_database_url_normalized_to_psycopg3() -> None:
    s1 = Settings(
        DATABASE_URL="postgresql://user:pass@ep-cool-bird.aws.neon.tech/neondb?sslmode=require"
    )
    assert s1.DATABASE_URL.startswith("postgresql+psycopg://")
    assert "sslmode=require" in s1.DATABASE_URL

    s2 = Settings(
        DATABASE_URL="postgres://user:pass@ep-cool-bird.aws.neon.tech/neondb?sslmode=require"
    )
    assert s2.DATABASE_URL.startswith("postgresql+psycopg://")


def test_production_disables_debug_and_rejects_localhost_database() -> None:
    prod = Settings(
        APP_ENV="production",
        DEBUG=True,
        JWT_SECRET_KEY="a-very-strong-production-secret-key-at-least-32-bytes",
        DATABASE_URL="postgresql://user:pass@localhost:5432/neondb",
    )
    assert prod.DEBUG is False

    with pytest.raises(RuntimeError, match="localhost"):
        prod.assert_production_runtime_safe()


def test_production_allows_remote_neon_database_and_vercel_cors() -> None:
    prod = Settings(
        APP_ENV="production",
        DEBUG=False,
        JWT_SECRET_KEY="a-very-strong-production-secret-key-at-least-32-bytes",
        DATABASE_URL="postgresql://user:pass@ep-cool-bird.aws.neon.tech/neondb?sslmode=require",
        CORS_ORIGINS="*,https://swiggy-campus-saver.vercel.app",
    )
    prod.assert_production_runtime_safe()
    assert prod.cors_origins_list == ["https://swiggy-campus-saver.vercel.app"]
