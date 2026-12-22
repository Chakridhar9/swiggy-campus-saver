import uuid
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import get_logger
from app.models.coupon import Coupon, CouponRedemption
from app.models.user import User
from app.schemas.coupon import (
    CouponListResponse,
    CouponOptimiseResponse,
    CouponRedemptionListResponse,
    CouponRedemptionResponse,
    CouponResponse,
    CouponValidationResult,
)

logger = get_logger(__name__)
TWO_PLACES = Decimal("0.01")


def _app_tz() -> ZoneInfo:
    return ZoneInfo(get_settings().APP_TIMEZONE)


def _now_ist() -> datetime:
    return datetime.now(_app_tz())


def _as_ist(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc).astimezone(_app_tz())
    return dt.astimezone(_app_tz())


def _money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def calculate_discount(
    coupon: Coupon,
    cart_subtotal: Decimal,
) -> tuple[Decimal, Decimal]:
    """Calculate (actual_discount, final_subtotal_after_discount) using Decimal."""
    subtotal = _money(cart_subtotal)
    if subtotal <= Decimal("0.00"):
        return Decimal("0.00"), Decimal("0.00")

    if coupon.discount_type == "PERCENTAGE":
        raw_discount = _money(
            subtotal * Decimal(coupon.discount_value) / Decimal("100")
        )
    elif coupon.discount_type == "FIXED":
        raw_discount = _money(Decimal(coupon.discount_value))
    else:
        return Decimal("0.00"), subtotal

    if coupon.max_discount_amount is not None:
        raw_discount = min(raw_discount, _money(Decimal(coupon.max_discount_amount)))

    actual_discount = _money(min(max(raw_discount, Decimal("0.00")), subtotal))
    final_subtotal = _money(subtotal - actual_discount)
    return actual_discount, final_subtotal


def _validate_coupon_object(
    db: Session,
    coupon: Coupon,
    user: User,
    cart_subtotal: Decimal,
    restaurant_id: str | None = None,
) -> CouponValidationResult:
    subtotal = _money(cart_subtotal)
    now_ist = _now_ist()

    def _ineligible(status_code: str, reason: str) -> CouponValidationResult:
        return CouponValidationResult(
            coupon_code=coupon.code,
            coupon_id=coupon.id,
            title=coupon.title,
            is_eligible=False,
            eligibility_status=status_code,
            reason=reason,
            cart_subtotal=subtotal,
            actual_discount=Decimal("0.00"),
            final_subtotal_after_discount=subtotal,
            source=coupon.source,
        )

    if not coupon.is_active:
        return _ineligible("INACTIVE", "This coupon is currently inactive.")

    if coupon.discount_type not in ("PERCENTAGE", "FIXED"):
        return _ineligible("INVALID_CONFIGURATION", "Invalid coupon discount type.")

    discount_val = Decimal(coupon.discount_value)
    if discount_val <= Decimal("0.00") or (
        coupon.discount_type == "PERCENTAGE" and discount_val > Decimal("100.00")
    ):
        return _ineligible(
            "INVALID_CONFIGURATION", "Invalid coupon discount configuration."
        )

    if _as_ist(coupon.start_date) > now_ist:
        return _ineligible("NOT_STARTED", "This coupon is not active yet.")

    if _as_ist(coupon.expiry_date) < now_ist:
        return _ineligible("EXPIRED", "This coupon has expired.")

    if coupon.applicable_user_id is not None and coupon.applicable_user_id != user.id:
        return _ineligible(
            "USER_NOT_APPLICABLE", "This coupon is restricted to another student account."
        )

    if coupon.applicable_restaurant_id is not None:
        if (
            restaurant_id is None
            or restaurant_id.strip().lower()
            != coupon.applicable_restaurant_id.strip().lower()
        ):
            return _ineligible(
                "RESTAURANT_NOT_APPLICABLE",
                f"Valid only for restaurant '{coupon.applicable_restaurant_id}'.",
            )

    min_order = _money(Decimal(coupon.min_order_amount))
    if subtotal < min_order:
        shortfall = _money(min_order - subtotal)
        return _ineligible(
            "MIN_ORDER_NOT_MET",
            f"Minimum subtotal of ₹{min_order} required (add ₹{shortfall} more).",
        )

    if coupon.usage_limit is not None:
        total_used = db.scalar(
            select(func.count(CouponRedemption.id)).where(
                CouponRedemption.coupon_id == coupon.id,
                CouponRedemption.status == "REDEEMED",
            )
        )
        if int(total_used or 0) >= coupon.usage_limit:
            return _ineligible(
                "USAGE_LIMIT_REACHED",
                "This coupon has reached its overall usage limit.",
            )

    if coupon.per_user_usage_limit is not None:
        user_used = db.scalar(
            select(func.count(CouponRedemption.id)).where(
                CouponRedemption.coupon_id == coupon.id,
                CouponRedemption.user_id == user.id,
                CouponRedemption.status == "REDEEMED",
            )
        )
        if int(user_used or 0) >= coupon.per_user_usage_limit:
            return _ineligible(
                "USER_USAGE_LIMIT_REACHED",
                "You have already reached the per-user redemption limit for this coupon.",
            )

    actual_discount, final_subtotal = calculate_discount(coupon, subtotal)
    return CouponValidationResult(
        coupon_code=coupon.code,
        coupon_id=coupon.id,
        title=coupon.title,
        is_eligible=True,
        eligibility_status="ELIGIBLE",
        reason=f"Eligible for ₹{actual_discount} subtotal discount.",
        cart_subtotal=subtotal,
        actual_discount=actual_discount,
        final_subtotal_after_discount=final_subtotal,
        source=coupon.source,
    )


def _derive_catalog_source(coupons: list[Coupon]) -> str:
    if not coupons:
        return "database"
    sources = {c.source for c in coupons}
    if sources == {"demo"}:
        return "demo"
    if "demo" in sources:
        return "mixed"
    return "database"


def list_available_coupons(
    db: Session,
    user: User,
    include_inactive: bool = False,
) -> CouponListResponse:
    stmt = select(Coupon).where(
        or_(
            Coupon.applicable_user_id.is_(None),
            Coupon.applicable_user_id == user.id,
        )
    )
    if not include_inactive:
        stmt = stmt.where(Coupon.is_active.is_(True))

    coupons = list(db.scalars(stmt.order_by(Coupon.code.asc())).all())
    source = _derive_catalog_source(coupons)
    note = (
        "Coupons managed in the Campus Saver database. "
        "Items marked source='demo' are sample development coupons, not live Swiggy offers."
    )
    return CouponListResponse(
        items=[CouponResponse.model_validate(c) for c in coupons],
        total=len(coupons),
        source=source,
        note=note,
    )


def get_coupon_by_id(
    db: Session,
    coupon_id: uuid.UUID,
    user: User,
) -> CouponResponse:
    coupon = db.scalar(select(Coupon).where(Coupon.id == coupon_id))
    if coupon is None or (
        coupon.applicable_user_id is not None and coupon.applicable_user_id != user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Coupon not found.",
        )
    return CouponResponse.model_validate(coupon)


def validate_coupon_code(
    db: Session,
    user: User,
    coupon_code: str,
    cart_subtotal: Decimal,
    restaurant_id: str | None = None,
) -> CouponValidationResult:
    normalized = coupon_code.strip().upper()
    subtotal = _money(cart_subtotal)
    coupon = db.scalar(select(Coupon).where(Coupon.code == normalized))
    if coupon is None:
        return CouponValidationResult(
            coupon_code=normalized,
            coupon_id=None,
            title=None,
            is_eligible=False,
            eligibility_status="NOT_FOUND",
            reason="Coupon code does not exist.",
            cart_subtotal=subtotal,
            actual_discount=Decimal("0.00"),
            final_subtotal_after_discount=subtotal,
            source="database",
        )
    return _validate_coupon_object(db, coupon, user, subtotal, restaurant_id)


def optimise_coupons_for_cart(
    db: Session,
    user: User,
    cart_subtotal: Decimal,
    restaurant_id: str | None = None,
) -> CouponOptimiseResponse:
    subtotal = _money(cart_subtotal)
    coupons = list(
        db.scalars(
            select(Coupon)
            .where(
                or_(
                    Coupon.applicable_user_id.is_(None),
                    Coupon.applicable_user_id == user.id,
                )
            )
            .order_by(Coupon.code.asc())
        ).all()
    )

    eligible: list[CouponValidationResult] = []
    ineligible: list[CouponValidationResult] = []

    for coupon in coupons:
        result = _validate_coupon_object(db, coupon, user, subtotal, restaurant_id)
        if result.is_eligible:
            eligible.append(result)
        else:
            ineligible.append(result)

    # Deterministic ranking: highest actual discount, then lowest final subtotal, then code
    eligible.sort(
        key=lambda item: (
            -item.actual_discount,
            item.final_subtotal_after_discount,
            item.coupon_code,
        )
    )

    best_coupon = eligible[0] if eligible else None
    estimated_savings = best_coupon.actual_discount if best_coupon else Decimal("0.00")
    final_subtotal = (
        best_coupon.final_subtotal_after_discount if best_coupon else subtotal
    )

    return CouponOptimiseResponse(
        cart_subtotal=subtotal,
        restaurant_id=restaurant_id,
        eligible_coupons=eligible,
        ineligible_coupons=ineligible,
        best_coupon=best_coupon,
        estimated_savings=estimated_savings,
        final_subtotal_after_discount=final_subtotal,
        source=_derive_catalog_source(coupons),
    )


def redeem_coupon_for_user(
    db: Session,
    user: User,
    coupon_code: str,
    cart_subtotal: Decimal,
    restaurant_id: str | None = None,
) -> CouponRedemptionResponse:
    normalized = coupon_code.strip().upper()
    subtotal = _money(cart_subtotal)

    try:
        coupon = db.scalar(
            select(Coupon).where(Coupon.code == normalized).with_for_update()
        )
        if coupon is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Coupon code does not exist.",
            )

        validation = _validate_coupon_object(db, coupon, user, subtotal, restaurant_id)
        if not validation.is_eligible:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=validation.reason,
            )

        redemption = CouponRedemption(
            user_id=user.id,
            coupon_id=coupon.id,
            coupon_code=coupon.code,
            restaurant_id=restaurant_id,
            cart_subtotal=subtotal,
            actual_discount=validation.actual_discount,
            final_payable_amount=validation.final_subtotal_after_discount,
            status="REDEEMED",
            source=coupon.source,
        )
        db.add(redemption)
        db.commit()
        db.refresh(redemption)
        logger.info("Coupon redeemed successfully (code=%s).", coupon.code)
        return CouponRedemptionResponse.model_validate(redemption)
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        logger.error("Coupon redemption failed: %s", exc.__class__.__name__)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to complete coupon redemption.",
        ) from exc


def list_user_redemptions(
    db: Session,
    user: User,
) -> CouponRedemptionListResponse:
    redemptions = list(
        db.scalars(
            select(CouponRedemption)
            .where(CouponRedemption.user_id == user.id)
            .order_by(CouponRedemption.redeemed_at.desc())
        ).all()
    )
    return CouponRedemptionListResponse(
        items=[CouponRedemptionResponse.model_validate(r) for r in redemptions],
        total=len(redemptions),
    )
