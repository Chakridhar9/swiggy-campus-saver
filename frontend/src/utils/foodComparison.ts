import type {
  AffordabilityStatus,
  DietaryPreference,
  FoodDiscoveryItem,
} from '../types/food'
import { getAffordabilityStatus } from './foodFilters'

export interface FoodCostAnalysis {
  item: FoodDiscoveryItem
  menuPrice: number
  estimatedDeliveryCharge: number
  applicableDiscount: number
  discountLabel: string
  estimatedPayable: number
  affordability: AffordabilityStatus
  remainingBudgetAfter: number
  budgetImpactPercent: number
}

export interface SmartRecommendationResult {
  recommendedItemId: string
  score: number
  reasons: string[]
}

export function analyzeFoodItemCost(
  item: FoodDiscoveryItem,
  remainingMonthlyBudget: number,
  dailyMealLimit: number,
): FoodCostAnalysis {
  const menuPrice = item.price
  const estimatedDeliveryCharge = item.deliveryMinutes <= 20 ? 15 : 25

  let applicableDiscount = 0
  let discountLabel = 'No demo coupon'

  if (menuPrice >= 199) {
    applicableDiscount = 45
    discountLabel = '₹45 OFF (Demo: SAVER45)'
  } else if (menuPrice >= 129) {
    applicableDiscount = 30
    discountLabel = '₹30 OFF (Demo: CAMPUS30)'
  } else if (menuPrice >= 100) {
    applicableDiscount = 15
    discountLabel = '₹15 OFF (Demo: CAMPUS15)'
  }

  const estimatedPayable = Math.max(
    0,
    menuPrice + estimatedDeliveryCharge - applicableDiscount,
  )
  const affordability = getAffordabilityStatus(estimatedPayable, dailyMealLimit)
  const remainingBudgetAfter = Math.max(
    0,
    remainingMonthlyBudget - estimatedPayable,
  )
  const budgetImpactPercent =
    remainingMonthlyBudget > 0
      ? Math.round((estimatedPayable / remainingMonthlyBudget) * 1000) / 10
      : 100

  return {
    item,
    menuPrice,
    estimatedDeliveryCharge,
    applicableDiscount,
    discountLabel,
    estimatedPayable,
    affordability,
    remainingBudgetAfter,
    budgetImpactPercent,
  }
}

export function getSmartRecommendation(
  analyses: FoodCostAnalysis[],
  preferredDiet: DietaryPreference,
): SmartRecommendationResult | null {
  if (analyses.length === 0) return null

  const payables = analyses.map((a) => a.estimatedPayable)
  const minPayable = Math.min(...payables)
  const maxPayable = Math.max(...payables)
  const payableSpread = Math.max(maxPayable - minPayable, 1)

  const scored = analyses.map((analysis) => {
    const { item, affordability, estimatedPayable } = analysis

    const affordabilityScore =
      affordability === 'Within Budget'
        ? 100
        : affordability === 'Near Budget Limit'
          ? 65
          : 25

    const ratingScore = (item.rating / 5) * 100
    const deliveryScore = Math.max(
      0,
      Math.min(100, 100 - (item.deliveryMinutes - 12) * 3),
    )

    const preferenceMatches =
      preferredDiet === 'All' ||
      item.dietary === preferredDiet ||
      (preferredDiet === 'Vegetarian' && item.dietary === 'Vegan')
    const preferenceScore = preferenceMatches ? 100 : 30

    const priceScore =
      analyses.length === 1
        ? 100
        : 100 - ((estimatedPayable - minPayable) / payableSpread) * 55

    const totalScore = Math.round(
      affordabilityScore * 0.3 +
        ratingScore * 0.25 +
        deliveryScore * 0.2 +
        preferenceScore * 0.15 +
        priceScore * 0.1,
    )

    return {
      analysis,
      totalScore,
      preferenceMatches,
    }
  })

  scored.sort((a, b) => b.totalScore - a.totalScore)
  const winner = scored[0]
  const { item, affordability, estimatedPayable, applicableDiscount } =
    winner.analysis

  const reasons: string[] = []
  reasons.push(
    `Estimated payable of ₹${estimatedPayable} is ${affordability.toLowerCase()}`,
  )
  reasons.push(`Strong ${item.rating.toFixed(1)}★ restaurant rating`)
  reasons.push(`Estimated delivery in ${item.deliveryTimeLabel}`)
  if (applicableDiscount > 0) {
    reasons.push(`Includes ₹${applicableDiscount} demonstration discount`)
  }
  if (preferredDiet !== 'All' && winner.preferenceMatches) {
    reasons.push(`Matches your ${preferredDiet} preference`)
  }

  return {
    recommendedItemId: item.id,
    score: winner.totalScore,
    reasons,
  }
}
