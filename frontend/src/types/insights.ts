import type { AppRoutePath } from '../constants/routes'
import type { ExpenseCategory } from './budget'

/**
 * Future FastAPI persistence interface for verified savings records.
 * Only genuinely redeemed coupons or verified lower-cost purchases belong here.
 */
export interface VerifiedSavingsRecord {
  id: string
  expenseId: string
  type: 'coupon' | 'comparison' | 'other'
  amount: number
  sourceLabel: string
  verifiedAt: string
}

export interface SavingsOverviewMetrics {
  actualRealisedSavings: number
  verifiedCouponSavings: number
  verifiedComparisonSavings: number
  otherVerifiedSavings: number
  estimatedPotentialSavings: number
  hasVerifiedSavingsData: boolean
}

export interface MonthlyComparisonPoint {
  monthKey: string
  monthLabel: string
  expenditure: number
  realisedSavings: number
}

export interface CampusKitchenRank {
  restaurant: string
  averagePrice: number
  rating: number
  itemCount: number
  valueScore: number
  rank: number
}

export interface SpendingBehaviourSummary {
  highestCategory: ExpenseCategory | 'None'
  highestCategoryAmount: number
  averageDailySpending: number
  averageTransactionValue: number
  budgetUtilisationPercent: number
  patternSummary: string
  monthlyComparisonNote: string | null
}

export interface CategoryInsightPoint {
  category: ExpenseCategory
  amount: number
  percentage: number
  color: string
}

export interface SavingsRecommendationItem {
  id: string
  title: string
  explanation: string
  potentialBenefit: string | null
  actionLabel: string
  actionTo: AppRoutePath
}

export interface MonthlyReportSummary {
  monthKey: string
  monthLabel: string
  totalExpenditure: number
  totalTransactions: number
  averageTransactionAmount: number
  highestSpendingCategory: string
  budgetUtilisationPercent: number
  verifiedSavings: number
}
