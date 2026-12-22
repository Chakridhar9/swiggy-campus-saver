from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.user_preference import UserPreference
from app.schemas.preferences import (
    UserPreferenceResponse,
    UserPreferenceUpsertRequest,
)


def get_user_preferences(
    db: Session, current_user: User
) -> UserPreferenceResponse:
    pref = db.scalar(
        select(UserPreference).where(UserPreference.user_id == current_user.id)
    )
    if pref is None:
        return UserPreferenceResponse(
            user_id=current_user.id,
            dietary_preference="No Preference",
            favorite_cuisines=[],
            preferred_meal_categories=[],
            max_meal_price=None,
            max_delivery_time=None,
            is_default=True,
            created_at=None,
            updated_at=None,
        )

    return UserPreferenceResponse(
        user_id=pref.user_id,
        dietary_preference=pref.dietary_preference,
        favorite_cuisines=pref.favorite_cuisines,
        preferred_meal_categories=pref.preferred_meal_categories,
        max_meal_price=pref.max_meal_price,
        max_delivery_time=pref.max_delivery_time,
        is_default=False,
        created_at=pref.created_at,
        updated_at=pref.updated_at,
    )


def upsert_user_preferences(
    db: Session,
    current_user: User,
    payload: UserPreferenceUpsertRequest,
) -> UserPreferenceResponse:
    pref = db.scalar(
        select(UserPreference).where(UserPreference.user_id == current_user.id)
    )

    if pref is None:
        pref = UserPreference(
            user_id=current_user.id,
            dietary_preference=payload.dietary_preference,
            favorite_cuisines=payload.favorite_cuisines,
            preferred_meal_categories=payload.preferred_meal_categories,
            max_meal_price=payload.max_meal_price,
            max_delivery_time=payload.max_delivery_time,
        )
        db.add(pref)
    else:
        pref.dietary_preference = payload.dietary_preference
        pref.favorite_cuisines = payload.favorite_cuisines
        pref.preferred_meal_categories = payload.preferred_meal_categories
        pref.max_meal_price = payload.max_meal_price
        pref.max_delivery_time = payload.max_delivery_time

    db.commit()
    db.refresh(pref)
    return UserPreferenceResponse(
        user_id=pref.user_id,
        dietary_preference=pref.dietary_preference,
        favorite_cuisines=pref.favorite_cuisines,
        preferred_meal_categories=pref.preferred_meal_categories,
        max_meal_price=pref.max_meal_price,
        max_delivery_time=pref.max_delivery_time,
        is_default=False,
        created_at=pref.created_at,
        updated_at=pref.updated_at,
    )
