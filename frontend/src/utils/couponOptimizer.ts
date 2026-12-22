import { ALL_CAMPUS_RESTAURANTS_LABEL } from '../constants/couponDemoData'
import type {
  BestCouponRecommendation,
  CouponEvaluation,
  DemoCartState,
  DemoCoupon,
  SavingsBreakdownData,
} from '../types/coupon'

function getTodayIsoDate(referenceDate: Date = new Date()): string {
  return referenceDate.toISOString().slice(0, 10)
}

export function formatCouponDiscountLabel(coupon: DemoCoupon): string {
  if (coupon.discountType === 'percentage') {
    return coupon.maxDiscount !== null
      ? `${coupon.discountValue}% OFF (up to ₹${coupon.maxDiscount})`
      : `${coupon.discountValue}% OFF`
  }
  if (coupon.discountType === 'free-delivery') {
    return 'Free Delivery'
  }
  return `₹${coupon.discountValue} OFF`
}

export function evaluateCoupon(
  coupon: DemoCoupon,
  cart: DemoCartState,
  referenceDate: Date = new Date(),
): CouponEvaluation {
  const todayIso = getTodayIsoDate(referenceDate)

  if (coupon.expiryDate < todayIso) {
    return {
      coupon,
      status: 'Expired',
      isEligible: false,
      actualSavings: 0,
      reason: `Expired on ${coupon.expiryDate}.`,
    }
  }

  const isGlobal =
    coupon.applicableRestaurant === ALL_CAMPUS_RESTAURANTS_LABEL
  if (!isGlobal && cart.restaurant !== coupon.applicableRestaurant) {
    return {
      coupon,
      status: 'Restaurant not applicable',
      isEligible: false,
      actualSavings: 0,
      reason: `Only valid at ${coupon.applicableRestaurant}.`,
    }
  }

  if (cart.orderAmount < coupon.minOrderValue) {
    const shortfall = coupon.minOrderValue - cart.orderAmount
    return {
      coupon,
      status: 'Minimum order not reached',
      isEligible: false,
      actualSavings: 0,
      reason: `Add ₹${shortfall} more to reach the ₹${coupon.minOrderValue} minimum order.`,
    }
  }

  let actualSavings: number
  if (coupon.discountType === 'percentage') {
    const rawPercentDiscount = Math.round(
      (cart.orderAmount * coupon.discountValue) / 100,
    )
    actualSavings =
      coupon.maxDiscount !== null
        ? Math.min(rawPercentDiscount, coupon.maxDiscount)
        : rawPercentDiscount
  } else if (coupon.discountType === 'free-delivery') {
    actualSavings = cart.estimatedDeliveryCharge
  } else {
    actualSavings = Math.min(coupon.discountValue, cart.orderAmount)
  }

  return {
    coupon,
    status: 'Eligible',
    isEligible: true,
    actualSavings,
    reason: `Saves ₹${actualSavings} on your ₹${cart.orderAmount} demonstration order.`,
  }
}

export function findBestCoupon(
  evaluations: CouponEvaluation[],
  cart: DemoCartState,
): BestCouponRecommendation | null {
  const eligible = evaluations.filter(
    (evaluation) => evaluation.isEligible && evaluation.actualSavings > 0,
  )

  if (eligible.length === 0) return null

  const sorted = [...eligible].sort((a, b) => {
    if (b.actualSavings !== a.actualSavings) {
      return b.actualSavings - a.actualSavings
    }
    if (a.coupon.minOrderValue !== b.coupon.minOrderValue) {
      return a.coupon.minOrderValue - b.coupon.minOrderValue
    }
    return a.coupon.expiryDate.localeCompare(b.coupon.expiryDate)
  })

  const best = sorted[0]
  const discountLabel = formatCouponDiscountLabel(best.coupon)
  const explanation = `${best.coupon.name} (${discountLabel}) delivers the highest actual savings of ₹${best.actualSavings} on your ₹${cart.orderAmount} order at ${cart.restaurant}.`

  return {
    evaluation: best,
    explanation,
  }
}

export function calculateSavingsBreakdown(
  cart: DemoCartState,
  selectedEvaluation: CouponEvaluation | null,
): SavingsBreakdownData {
  const originalAmount = cart.orderAmount
  const estimatedDeliveryCharge = cart.estimatedDeliveryCharge

  const isDeliveryWaiver =
    selectedEvaluation?.isEligible &&
    selectedEvaluation.coupon.discountType === 'free-delivery'

  const applicableDiscount =
    selectedEvaluation?.isEligible && !isDeliveryWaiver
      ? selectedEvaluation.actualSavings
      : 0

  const effectiveDeliveryCharge = isDeliveryWaiver
    ? 0
    : estimatedDeliveryCharge

  const totalSavings = selectedEvaluation?.isEligible
    ? selectedEvaluation.actualSavings
    : 0

  const finalPayableAmount = Math.max(
    0,
    originalAmount + effectiveDeliveryCharge - applicableDiscount,
  )

  return {
    originalAmount,
    applicableDiscount,
    estimatedDeliveryCharge: effectiveDeliveryCharge,
    finalPayableAmount,
    totalSavings,
  }
}
