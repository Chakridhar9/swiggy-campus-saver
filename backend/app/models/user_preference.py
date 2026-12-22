import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Uuid,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User

JSON_VARIANT = JSON().with_variant(JSONB(astext_type=String()), "postgresql")


class UserPreference(Base):
    __tablename__ = "user_preferences"
    __table_args__ = (
        CheckConstraint(
            "max_meal_price IS NULL OR max_meal_price > 0",
            name="ck_user_preferences_positive_price",
        ),
        CheckConstraint(
            "max_delivery_time IS NULL OR max_delivery_time > 0",
            name="ck_user_preferences_positive_delivery",
        ),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    dietary_preference: Mapped[str] = mapped_column(
        String(40),
        default="No Preference",
        server_default=text("'No Preference'"),
        nullable=False,
    )
    favorite_cuisines: Mapped[list[str]] = mapped_column(
        JSON_VARIANT,
        default=list,
        server_default=text("'[]'"),
        nullable=False,
    )
    preferred_meal_categories: Mapped[list[str]] = mapped_column(
        JSON_VARIANT,
        default=list,
        server_default=text("'[]'"),
        nullable=False,
    )
    max_meal_price: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 2),
        nullable=True,
    )
    max_delivery_time: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    user: Mapped["User"] = relationship("User", back_populates="preference")
