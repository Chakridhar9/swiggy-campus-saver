export type BackendDiscountType = 'PERCENTAGE' | 'FIXED'

export interface CouponApi {
  id: string
  code: string
  title: string
  description: string | null
  discount_type: BackendDiscountType
  discount_value: string | number
  max_discount_amount: string | number | null
  min_order_amount: string | number
  start_date: string
  expiry_date: string
  is_active: boolean
  applicable_restaurant_id: string | null
  applicable_user_id: string | null
  usage_limit: number | null
  per_user_usage_limit: number | null
  terms_and_restrictions: string[]
  source: string
  created_at: string
  updated_at: string
}

export interface CouponListResponseApi {
  items: CouponApi[]
  total: number
  source: string
  note: string
}

export interface CouponValidateRequestApi {
  coupon_code: string
  cart_subtotal: string
  restaurant_id: string | null
}

export interface CouponValidationResultApi {
  coupon_code: string
  coupon_id: string | null
  title: string | null
  is_eligible: boolean
  eligibility_status: string
  reason: string
  cart_subtotal: string | number
  actual_discount: string | number
  final_subtotal_after_discount: string | number
  source: string
  fee_disclaimer: string
}

export interface CouponOptimiseRequestApi {
  cart_subtotal: string
  restaurant_id: string | null
}

export interface CouponOptimiseResponseApi {
  cart_subtotal: string | number
  restaurant_id: string | null
  eligible_coupons: CouponValidationResultApi[]
  ineligible_coupons: CouponValidationResultApi[]
  best_coupon: CouponValidationResultApi | null
  estimated_savings: string | number
  final_subtotal_after_discount: string | number
  source: string
  fee_disclaimer: string
}

export interface CouponRedeemRequestApi {
  coupon_code: string
  cart_subtotal: string
  restaurant_id: string | null
}

export interface CouponRedemptionApi {
  id: string
  coupon_id: string
  coupon_code: string
  restaurant_id: string | null
  cart_subtotal: string | number
  actual_discount: string | number
  final_payable_amount: string | number
  status: string
  source: string
  redeemed_at: string
  fee_disclaimer: string
}

export interface CouponRedemptionListResponseApi {
  items: CouponRedemptionApi[]
  total: number
}
