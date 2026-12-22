import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

DiscountType = Literal["PERCENTAGE", "FIXED"]

SUBTOTAL_FEE_DISCLAIMER = (
    "Subtotal discount only; taxes, delivery, and platform fees are not included."
)


def _quantize_money(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"))


class CouponResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    code: str
    title: str
    description: str | None
    discount_type: DiscountType
    discount_value: Decimal
    max_discount_amount: Decimal | None
    min_order_amount: Decimal
    start_date: datetime
    expiry_date: datetime
    is_active: bool
    applicable_restaurant_id: str | None
    applicable_user_id: uuid.UUID | None
    usage_limit: int | None
    per_user_usage_limit: int | None
    terms_and_restrictions: list[str]
    source: str
    created_at: datetime
    updated_at: datetime


class CouponListResponse(BaseModel):
    items: list[CouponResponse]
    total: int
    source: str
    note: str


class CouponValidateRequest(BaseModel):
    coupon_code: str = Field(..., min_length=1, max_length=50)
    cart_subtotal: Decimal = Field(..., ge=Decimal("0.00"), max_digits=10, decimal_places=2)
    restaurant_id: str | None = Field(default=None, max_length=120)

    @field_validator("coupon_code")
    @classmethod
    def normalize_code(cls, value: str) -> str:
        trimmed = value.strip().upper()
        if not trimmed:
            raise ValueError("Coupon code cannot be blank.")
        return trimmed

    @field_validator("restaurant_id")
    @classmethod
    def normalize_restaurant_id(cls, value: str | None) -> str | None:
        if value is None:
            return None
        trimmed = value.strip()
        return trimmed or None

    @field_validator("cart_subtotal")
    @classmethod
    def round_subtotal(cls, value: Decimal) -> Decimal:
        return _quantize_money(value)


class CouponValidationResult(BaseModel):
    coupon_code: str
    coupon_id: uuid.UUID | None = None
    title: str | None = None
    is_eligible: bool
    eligibility_status: str
    reason: str
    cart_subtotal: Decimal
    actual_discount: Decimal
    final_subtotal_after_discount: Decimal
    source: str
    fee_disclaimer: str = SUBTOTAL_FEE_DISCLAIMER


class CouponOptimiseRequest(BaseModel):
    cart_subtotal: Decimal = Field(..., ge=Decimal("0.00"), max_digits=10, decimal_places=2)
    restaurant_id: str | None = Field(default=None, max_length=120)

    @field_validator("restaurant_id")
    @classmethod
    def normalize_restaurant_id(cls, value: str | None) -> str | None:
        if value is None:
            return None
        trimmed = value.strip()
        return trimmed or None

    @field_validator("cart_subtotal")
    @classmethod
    def round_subtotal(cls, value: Decimal) -> Decimal:
        return _quantize_money(value)


class CouponOptimiseResponse(BaseModel):
    cart_subtotal: Decimal
    restaurant_id: str | None
    eligible_coupons: list[CouponValidationResult]
    ineligible_coupons: list[CouponValidationResult]
    best_coupon: CouponValidationResult | None
    estimated_savings: Decimal
    final_subtotal_after_discount: Decimal
    source: str
    fee_disclaimer: str = SUBTOTAL_FEE_DISCLAIMER


class CouponRedeemRequest(CouponValidateRequest):
    pass


class CouponRedemptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    coupon_id: uuid.UUID
    coupon_code: str
    restaurant_id: str | None
    cart_subtotal: Decimal
    actual_discount: Decimal
    final_payable_amount: Decimal
    status: str
    source: str
    redeemed_at: datetime
    fee_disclaimer: str = SUBTOTAL_FEE_DISCLAIMER


class CouponRedemptionListResponse(BaseModel):
    items: list[CouponRedemptionResponse]
    total: int
