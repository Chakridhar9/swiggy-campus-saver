import uuid
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import (
    Boolean,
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

JSON_VARIANT = JSON().with_variant(JSONB(astext_type=String()), "postgresql")


class Coupon(Base):
    __tablename__ = "coupons"
    __table_args__ = (
        CheckConstraint(
            "discount_type IN ('PERCENTAGE', 'FIXED')",
            name="ck_coupons_valid_discount_type",
        ),
        CheckConstraint(
            "discount_value > 0",
            name="ck_coupons_positive_discount_value",
        ),
        CheckConstraint(
            "max_discount_amount IS NULL OR max_discount_amount > 0",
            name="ck_coupons_positive_max_discount",
        ),
        CheckConstraint(
            "min_order_amount >= 0",
            name="ck_coupons_non_negative_min_order",
        ),
        CheckConstraint(
            "usage_limit IS NULL OR usage_limit > 0",
            name="ck_coupons_positive_usage_limit",
        ),
        CheckConstraint(
            "per_user_usage_limit IS NULL OR per_user_usage_limit > 0",
            name="ck_coupons_positive_per_user_limit",
        ),
        CheckConstraint(
            "expiry_date >= start_date",
            name="ck_coupons_valid_date_window",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
        nullable=False,
    )
    title: Mapped[str] = mapped_column(
        String(160),
        nullable=False,
    )
    description: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )
    discount_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )
    discount_value: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )
    max_discount_amount: Mapped[Decimal | None] = mapped_column(
        Numeric(10, 2),
        nullable=True,
    )
    min_order_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        default=Decimal("0.00"),
        server_default=text("0.00"),
        nullable=False,
    )
    start_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    expiry_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=text("true"),
        nullable=False,
    )
    applicable_restaurant_id: Mapped[str | None] = mapped_column(
        String(120),
        index=True,
        nullable=True,
    )
    applicable_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=True,
    )
    usage_limit: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )
    per_user_usage_limit: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )
    terms_and_restrictions: Mapped[list[str]] = mapped_column(
        JSON_VARIANT,
        default=list,
        nullable=False,
    )
    source: Mapped[str] = mapped_column(
        String(32),
        default="database",
        server_default=text("'database'"),
        nullable=False,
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

    redemptions: Mapped[list["CouponRedemption"]] = relationship(
        "CouponRedemption",
        back_populates="coupon",
        cascade="all, delete-orphan",
    )


class CouponRedemption(Base):
    __tablename__ = "coupon_redemptions"
    __table_args__ = (
        CheckConstraint(
            "cart_subtotal >= 0",
            name="ck_coupon_redemptions_non_negative_subtotal",
        ),
        CheckConstraint(
            "actual_discount >= 0",
            name="ck_coupon_redemptions_non_negative_discount",
        ),
        CheckConstraint(
            "final_payable_amount >= 0",
            name="ck_coupon_redemptions_non_negative_payable",
        ),
        CheckConstraint(
            "actual_discount <= cart_subtotal",
            name="ck_coupon_redemptions_discount_lte_subtotal",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    coupon_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("coupons.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    coupon_code: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )
    restaurant_id: Mapped[str | None] = mapped_column(
        String(120),
        nullable=True,
    )
    cart_subtotal: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )
    actual_discount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )
    final_payable_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
    )
    status: Mapped[str] = mapped_column(
        String(32),
        default="REDEEMED",
        server_default=text("'REDEEMED'"),
        nullable=False,
    )
    source: Mapped[str] = mapped_column(
        String(32),
        default="database",
        server_default=text("'database'"),
        nullable=False,
    )
    redeemed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    coupon: Mapped["Coupon"] = relationship(
        "Coupon",
        back_populates="redemptions",
    )
