from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import app

client = TestClient(app)


def test_read_root() -> None:
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Swiggy Campus Saver API" in data["message"]
    assert data["docs"] == "/docs"


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "Swiggy Campus Saver API"


def test_api_v1_health_endpoint() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["version"] == "0.1.0"


def test_docs_and_openapi_available() -> None:
    docs_response = client.get("/docs")
    assert docs_response.status_code == 200

    openapi_response = client.get("/openapi.json")
    assert openapi_response.status_code == 200
    assert openapi_response.json()["info"]["title"] == "Swiggy Campus Saver API"


def test_settings_rejects_non_postgres_database_url() -> None:
    try:
        Settings(DATABASE_URL="sqlite:///./local.db")
        raised = False
    except ValueError:
        raised = True
    assert raised is True


def test_settings_strips_wildcard_cors_in_production() -> None:
    prod_settings = Settings(
        APP_ENV="production",
        JWT_SECRET_KEY="a-very-strong-production-secret-key-at-least-32-bytes",
        CORS_ORIGINS="*,http://localhost:5173",
    )
    assert prod_settings.cors_origins_list == ["http://localhost:5173"]


def test_settings_rejects_weak_jwt_secret_in_production() -> None:
    try:
        Settings(APP_ENV="production", JWT_SECRET_KEY="short")
        raised = False
    except ValueError:
        raised = True
    assert raised is True
