from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.api.dependencies import get_db
from app.core.config import get_settings
from app.db.session import check_database_connection

router = APIRouter()
settings = get_settings()


@router.get("/health", tags=["Health"])
def get_health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "version": settings.APP_VERSION,
    }


@router.get("/health/database", tags=["Health"])
def get_database_health(db: Session = Depends(get_db)) -> JSONResponse:
    is_connected = check_database_connection(db)
    if not is_connected:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={
                "status": "error",
                "database": "unavailable",
                "detail": "PostgreSQL database connection check failed.",
            },
        )

    return JSONResponse(
        status_code=status.HTTP_200_OK,
        content={
            "status": "ok",
            "database": "connected",
        },
    )
