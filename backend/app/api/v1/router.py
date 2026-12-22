from fastapi import APIRouter

from app.api.v1.endpoints import (
    analytics,
    assistant,
    auth,
    budget,
    coupons,
    expenses,
    food,
    health,
    preferences,
    profile,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(profile.router, prefix="/profile", tags=["Profile"])
api_router.include_router(
    preferences.router, prefix="/preferences", tags=["Preferences"]
)
api_router.include_router(budget.router, prefix="/budget", tags=["Budget"])
api_router.include_router(expenses.router, prefix="/expenses", tags=["Expenses"])
api_router.include_router(
    analytics.router, prefix="/analytics", tags=["Analytics"]
)
api_router.include_router(food.router, prefix="/food", tags=["Food Discovery"])
api_router.include_router(coupons.router, prefix="/coupons", tags=["Coupons"])
api_router.include_router(
    assistant.router, prefix="/assistant", tags=["AI Assistant"]
)
