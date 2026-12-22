export type CouponCategory =
  | 'All Offers'
  | 'Percentage Discounts'
  | 'Flat Discounts'
  | 'Free Delivery'
  | 'Restaurant-Specific Offers'

export type CouponSortOption =
  | 'highest-savings'
  | 'lowest-min-order'
  | 'expiring-soon'

export type CouponEligibilityStatus =
  | 'Eligible'
  | 'Minimum order not reached'
  | 'Expired'
  | 'Restaurant not applicable'

export type CouponDiscountType = 'percentage' | 'flat' | 'free-delivery'

export interface DemoCoupon {
  id: string
  name: string
  code: string
  category: Exclude<CouponCategory, 'All Offers'>
  discountType: CouponDiscountType
  discountValue: number
  maxDiscount: number | null
  minOrderValue: number
  expiryDate: string
  applicableRestaurant: string
  description: string
  restrictions: string[]
}

export interface DemoCartState {
  orderAmount: number
  restaurant: string
  estimatedDeliveryCharge: number
}

export interface CouponEvaluation {
  coupon: DemoCoupon
  status: CouponEligibilityStatus
  isEligible: boolean
  actualSavings: number
  reason: string
}

export interface BestCouponRecommendation {
  evaluation: CouponEvaluation
  explanation: string
}

export interface SavingsBreakdownData {
  originalAmount: number
  applicableDiscount: number
  estimatedDeliveryCharge: number
  finalPayableAmount: number
  totalSavings: number
}
