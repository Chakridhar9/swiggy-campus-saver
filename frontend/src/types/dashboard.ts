export interface OverviewMetric {
  id: string
  title: string
  amount: string
  description: string
  tone: 'orange' | 'charcoal' | 'success' | 'warning'
  iconName: 'wallet' | 'receipt' | 'piggyBank' | 'sparkles'
}

export interface BudgetProgressData {
  monthlyBudget: number
  amountSpent: number
  remainingBalance: number
  dailyTarget: number
  daysRemaining: number
  statusLabel: string
}

export interface WeeklySpendPoint {
  day: string
  spent: number
  target: number
}

export interface CategorySpendPoint {
  category: string
  amount: number
  color: string
}

export interface FoodRecommendation {
  id: string
  name: string
  restaurant: string
  price: number
  rating: number
  deliveryTime: string
  imageUrl: string
  badge: string
}

export interface CouponOffer {
  id: string
  title: string
  code: string
  eligibility: string
  expiry: string
  highlight: 'orange' | 'success' | 'warning'
}

export interface AiInsightData {
  headline: string
  message: string
  ctaLabel: string
}
