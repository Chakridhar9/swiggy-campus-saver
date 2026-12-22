from collections.abc import Generator

from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.api.dependencies import get_db
from app.main import app


class _HealthyMockSession:
    def execute(self, _statement: object) -> int:
        return 1

    def close(self) -> None:
        return None


class _FailingMockSession:
    def execute(self, _statement: object) -> None:
        raise OperationalError("SELECT 1", {}, Exception("Connection refused"))

    def close(self) -> None:
        return None


def _override_healthy_db() -> Generator[_HealthyMockSession, None, None]:
    session = _HealthyMockSession()
    try:
        yield session
    finally:
        session.close()


def _override_failing_db() -> Generator[_FailingMockSession, None, None]:
    session = _FailingMockSession()
    try:
        yield session
    finally:
        session.close()


def test_database_health_connected() -> None:
    app.dependency_overrides[get_db] = _override_healthy_db
    try:
        client = TestClient(app)
        response = client.get("/health/database")
        assert response.status_code == 200
        assert response.json() == {"status": "ok", "database": "connected"}

        v1_response = client.get("/api/v1/health/database")
        assert v1_response.status_code == 200
        assert v1_response.json() == {"status": "ok", "database": "connected"}
    finally:
        app.dependency_overrides.clear()


def test_database_health_unavailable() -> None:
    app.dependency_overrides[get_db] = _override_failing_db
    try:
        client = TestClient(app)
        response = client.get("/health/database")
        assert response.status_code == 503
        data = response.json()
        assert data["status"] == "error"
        assert data["database"] == "unavailable"

        v1_response = client.get("/api/v1/health/database")
        assert v1_response.status_code == 503
    finally:
        app.dependency_overrides.clear()
