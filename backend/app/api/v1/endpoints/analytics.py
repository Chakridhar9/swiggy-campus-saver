from typing import Literal

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.analytics import SpendingAnalyticsResponse
from app.services.analytics_service import get_spending_analytics

router = APIRouter()


@router.get(
    "/spending",
    response_model=SpendingAnalyticsResponse,
    status_code=status.HTTP_200_OK,
    summary="Retrieve aggregated spending analytics for the authenticated student",
)
def read_spending_analytics(
    period: Literal["daily", "weekly", "monthly"] = Query(default="monthly"),
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> SpendingAnalyticsResponse:
    return get_spending_analytics(db, current_student, period=period)
