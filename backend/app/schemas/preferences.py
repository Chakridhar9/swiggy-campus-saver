import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _clean_string_list(values: list[str]) -> list[str]:
    seen: set[str] = set()
    cleaned_list: list[str] = []
    for item in values:
        cleaned = " ".join(item.split())
        if not cleaned:
            continue
        key = cleaned.lower()
        if key not in seen:
            seen.add(key)
            cleaned_list.append(cleaned)
    return cleaned_list


class UserPreferenceUpsertRequest(BaseModel):
    dietary_preference: str = Field(
        default="No Preference", min_length=2, max_length=40
    )
    favorite_cuisines: list[str] = Field(default_factory=list, max_length=25)
    preferred_meal_categories: list[str] = Field(
        default_factory=list, max_length=15
    )
    max_meal_price: Decimal | None = Field(default=None, gt=0, le=10000)
    max_delivery_time: int | None = Field(default=None, ge=5, le=180)

    @field_validator("dietary_preference")
    @classmethod
    def clean_dietary(cls, value: str) -> str:
        cleaned = " ".join(value.split())
        if len(cleaned) < 2:
            raise ValueError("Dietary preference must be at least 2 characters.")
        return cleaned

    @field_validator("favorite_cuisines")
    @classmethod
    def clean_cuisines(cls, value: list[str]) -> list[str]:
        return _clean_string_list(value)

    @field_validator("preferred_meal_categories")
    @classmethod
    def clean_categories(cls, value: list[str]) -> list[str]:
        return _clean_string_list(value)


class UserPreferenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    dietary_preference: str
    favorite_cuisines: list[str]
    preferred_meal_categories: list[str]
    max_meal_price: Decimal | None = None
    max_delivery_time: int | None = None
    is_default: bool = False
    created_at: datetime | None = None
    updated_at: datetime | None = None
