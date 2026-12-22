import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_student, get_db
from app.models.user import User
from app.schemas.coupon import (
    CouponListResponse,
    CouponOptimiseRequest,
    CouponOptimiseResponse,
    CouponRedeemRequest,
    CouponRedemptionListResponse,
    CouponRedemptionResponse,
    CouponResponse,
    CouponValidateRequest,
    CouponValidationResult,
)
from app.services.coupon_service import (
    get_coupon_by_id,
    list_available_coupons,
    list_user_redemptions,
    optimise_coupons_for_cart,
    redeem_coupon_for_user,
    validate_coupon_code,
)

router = APIRouter()


@router.get("", response_model=CouponListResponse)
def get_coupons(
    include_inactive: bool = Query(default=False),
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponListResponse:
    return list_available_coupons(
        db=db,
        user=current_student,
        include_inactive=include_inactive,
    )


@router.get("/redemptions/me", response_model=CouponRedemptionListResponse)
def get_my_redemptions(
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponRedemptionListResponse:
    return list_user_redemptions(db=db, user=current_student)


@router.get("/{coupon_id}", response_model=CouponResponse)
def get_coupon_detail(
    coupon_id: uuid.UUID,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponResponse:
    return get_coupon_by_id(db=db, coupon_id=coupon_id, user=current_student)


@router.post("/validate", response_model=CouponValidationResult)
def validate_coupon(
    payload: CouponValidateRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponValidationResult:
    return validate_coupon_code(
        db=db,
        user=current_student,
        coupon_code=payload.coupon_code,
        cart_subtotal=payload.cart_subtotal,
        restaurant_id=payload.restaurant_id,
    )


@router.post("/optimise", response_model=CouponOptimiseResponse)
def optimise_coupons(
    payload: CouponOptimiseRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponOptimiseResponse:
    return optimise_coupons_for_cart(
        db=db,
        user=current_student,
        cart_subtotal=payload.cart_subtotal,
        restaurant_id=payload.restaurant_id,
    )


@router.post("/redeem", response_model=CouponRedemptionResponse)
def redeem_coupon(
    payload: CouponRedeemRequest,
    current_student: User = Depends(get_current_student),
    db: Session = Depends(get_db),
) -> CouponRedemptionResponse:
    return redeem_coupon_for_user(
        db=db,
        user=current_student,
        coupon_code=payload.coupon_code,
        cart_subtotal=payload.cart_subtotal,
        restaurant_id=payload.restaurant_id,
    )
