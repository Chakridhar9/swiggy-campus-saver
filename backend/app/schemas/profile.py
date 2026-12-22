import re
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _normalize_required_text(value: str, field_label: str) -> str:
    cleaned = " ".join(value.split())
    if len(cleaned) < 2:
        raise ValueError(f"{field_label} must be at least 2 characters.")
    return cleaned


class StudentProfileUpsertRequest(BaseModel):
    college_name: str = Field(min_length=2, max_length=160)
    course: str = Field(min_length=2, max_length=120)
    branch: str = Field(min_length=2, max_length=120)
    academic_year: str = Field(min_length=2, max_length=40)
    phone_number: str | None = Field(default=None, max_length=25)

    @field_validator("college_name")
    @classmethod
    def clean_college(cls, value: str) -> str:
        return _normalize_required_text(value, "College name")

    @field_validator("course")
    @classmethod
    def clean_course(cls, value: str) -> str:
        return _normalize_required_text(value, "Course")

    @field_validator("branch")
    @classmethod
    def clean_branch(cls, value: str) -> str:
        return _normalize_required_text(value, "Branch")

    @field_validator("academic_year")
    @classmethod
    def clean_academic_year(cls, value: str) -> str:
        return _normalize_required_text(value, "Academic year")

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = " ".join(value.split())
        if not cleaned:
            return None
        if not re.match(r"^[+\d\s()-]{7,20}$", cleaned):
            raise ValueError("Please enter a valid phone number.")
        return cleaned


class StudentProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: uuid.UUID
    college_name: str
    course: str
    branch: str
    academic_year: str
    phone_number: str | None = None
    created_at: datetime
    updated_at: datetime


class StudentProfileStatusResponse(BaseModel):
    exists: bool
    profile: StudentProfileResponse | None = None
    message: str
