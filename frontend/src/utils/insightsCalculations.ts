import {
  ALL_CAMPUS_RESTAURANTS_LABEL,
  DEMO_COUPONS,
} from '../constants/couponDemoData'
import { ROUTES } from '../constants/routes'
import type { BudgetMetrics, ExpenseRecord } from '../types/budget'
import type { FoodDiscoveryItem } from '../types/food'
import type {
  CampusKitchenRank,
  CategoryInsightPoint,
  MonthlyComparisonPoint,
  MonthlyReportSummary,
  SavingsOverviewMetrics,
  SavingsRecommendationItem,
  SpendingBehaviourSummary,
  VerifiedSavingsRecord,
} from '../types/insights'
import { calculateCategoryBreakdown } from './budgetCalculations'
import { evaluateCoupon, findBestCoupon } from './couponOptimizer'
import {
  calculateHistorySummary,
  calculateMonthlySpendingTrend,
} from './historyFilters'

export function calculateSavingsOverview(
  expenses: ExpenseRecord[],
  averageTransactionValue: number,
  verifiedRecords: VerifiedSavingsRecord[] = [],
): SavingsOverviewMetrics {
  let verifiedCouponSavings = 0
  let verifiedComparisonSavings = 0
  let otherVerifiedSavings = 0

  for (const record of verifiedRecords) {
    if (record.amount <= 0) continue
    if (record.type === 'coupon') verifiedCouponSavings += record.amount
    else if (record.type === 'comparison') {
      verifiedComparisonSavings += record.amount
    } else {
      otherVerifiedSavings += record.amount
    }
  }

  const actualRealisedSavings =
    verifiedCouponSavings + verifiedComparisonSavings + otherVerifiedSavings

  // Deterministic potential savings estimate using existing coupon optimiser
  // without counting eligible coupons as realised savings.
  const referenceOrderAmount =
    averageTransactionValue > 0 ? averageTransactionValue : 180
  const demoCart = {
    orderAmount: referenceOrderAmount,
    restaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
    estimatedDeliveryCharge: 25,
  }
  const bestCoupon = findBestCoupon(
    DEMO_COUPONS.map((c) => evaluateCoupon(c, demoCart)),
    demoCart,
  )

  const perOrderPotential = bestCoupon?.evaluation.actualSavings ?? 0
  const estimatedOrderCount = Math.min(4, Math.max(1, Math.floor(expenses.length / 2)))
  const estimatedPotentialSavings =
    expenses.length > 0 ? perOrderPotential * estimatedOrderCount : perOrderPotential

  return {
    actualRealisedSavings,
    verifiedCouponSavings,
    verifiedComparisonSavings,
    otherVerifiedSavings,
    estimatedPotentialSavings,
    hasVerifiedSavingsData: verifiedRecords.length > 0,
  }
}

export function buildMonthlyExpenditureVsSavings(
  expenses: ExpenseRecord[],
  verifiedRecords: VerifiedSavingsRecord[] = [],
): MonthlyComparisonPoint[] {
  const trend = calculateMonthlySpendingTrend(expenses)
  const savingsByMonth = new Map<string, number>()

  for (const record of verifiedRecords) {
    const monthKey = record.verifiedAt.slice(0, 7)
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue
    savingsByMonth.set(
      monthKey,
      (savingsByMonth.get(monthKey) ?? 0) + record.amount,
    )
  }

  return trend.map((point) => ({
    monthKey: point.monthKey,
    monthLabel: point.monthLabel,
    expenditure: point.amount,
    realisedSavings: savingsByMonth.get(point.monthKey) ?? 0,
  }))
}

export function rankAffordableCampusKitchens(
  items: FoodDiscoveryItem[],
): CampusKitchenRank[] {
  if (items.length === 0) return []

  const grouped = new Map<
    string,
    { totalPrice: number; totalRating: number; count: number }
  >()

  for (const item of items) {
    const existing = grouped.get(item.restaurant) ?? {
      totalPrice: 0,
      totalRating: 0,
      count: 0,
    }
    grouped.set(item.restaurant, {
      totalPrice: existing.totalPrice + item.price,
      totalRating: existing.totalRating + item.rating,
      count: existing.count + 1,
    })
  }

  const ranked = Array.from(grouped.entries()).map(([restaurant, stats]) => {
    const averagePrice = Math.round(stats.totalPrice / stats.count)
    const rating = Math.round((stats.totalRating / stats.count) * 10) / 10
    const valueScore = Math.round((rating / Math.max(averagePrice, 1)) * 1000)
    return {
      restaurant,
      averagePrice,
      rating,
      itemCount: stats.count,
      valueScore,
      rank: 0,
    }
  })

  ranked.sort((a, b) => {
    if (b.valueScore !== a.valueScore) return b.valueScore - a.valueScore
    return a.averagePrice - b.averagePrice
  })

  return ranked.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }))
}

export function analyzeSpendingBehaviour(
  expenses: ExpenseRecord[],
  metrics: BudgetMetrics,
  monthlyTrend: MonthlyComparisonPoint[],
): SpendingBehaviourSummary {
  const historySummary = calculateHistorySummary(expenses)
  const categories = calculateCategoryBreakdown(expenses)
  const sortedCategories = [...categories].sort((a, b) => b.amount - a.amount)
  const topCategory = sortedCategories[0]

  const distinctDays = new Set(expenses.map((e) => e.date)).size
  const averageDailySpending =
    distinctDays > 0 ? Math.round(metrics.totalSpent / distinctDays) : 0

  const highestCategory =
    topCategory && topCategory.amount > 0 ? topCategory.category : 'None'
  const highestCategoryAmount = topCategory ? topCategory.amount : 0

  let patternSummary = 'No recorded expenses available yet to analyse.'
  if (expenses.length > 0) {
    const budgetStateText =
      metrics.status === 'exceeded'
        ? 'Your spending has exceeded your monthly budget.'
        : metrics.status === 'warning'
          ? 'Your spending is approaching your monthly budget limit.'
          : 'Your spending is currently within your monthly budget.'
    patternSummary = `Your highest spending category is ${highestCategory} (₹${highestCategoryAmount.toLocaleString('en-IN')}). ${budgetStateText}`
  }

  let monthlyComparisonNote: string | null = null
  if (monthlyTrend.length >= 2) {
    const latest = monthlyTrend[monthlyTrend.length - 1]
    const previous = monthlyTrend[monthlyTrend.length - 2]
    if (latest.expenditure > previous.expenditure) {
      monthlyComparisonNote = `Expenditure in ${latest.monthLabel} (₹${latest.expenditure.toLocaleString('en-IN')}) is higher than ${previous.monthLabel} (₹${previous.expenditure.toLocaleString('en-IN')}).`
    } else if (latest.expenditure < previous.expenditure) {
      monthlyComparisonNote = `Expenditure in ${latest.monthLabel} (₹${latest.expenditure.toLocaleString('en-IN')}) decreased compared with ${previous.monthLabel} (₹${previous.expenditure.toLocaleString('en-IN')}).`
    } else {
      monthlyComparisonNote = `Expenditure in ${latest.monthLabel} matches ${previous.monthLabel} (₹${latest.expenditure.toLocaleString('en-IN')}).`
    }
  }

  return {
    highestCategory,
    highestCategoryAmount,
    averageDailySpending,
    averageTransactionValue: historySummary.averageTransactionValue,
    budgetUtilisationPercent: metrics.utilisationPercent,
    patternSummary,
    monthlyComparisonNote,
  }
}

export function buildCategoryInsights(
  expenses: ExpenseRecord[],
): CategoryInsightPoint[] {
  const breakdown = calculateCategoryBreakdown(expenses)
  const total = breakdown.reduce((sum, item) => sum + item.amount, 0)

  return breakdown.map((item) => ({
    category: item.category,
    amount: item.amount,
    percentage: total > 0 ? Math.round((item.amount / total) * 1000) / 10 : 0,
    color: item.color,
  }))
}

export function buildPersonalizedRecommendations(
  expenses: ExpenseRecord[],
  metrics: BudgetMetrics,
  overview: SavingsOverviewMetrics,
  kitchens: CampusKitchenRank[],
): SavingsRecommendationItem[] {
  const recommendations: SavingsRecommendationItem[] = []
  const categories = calculateCategoryBreakdown(expenses).sort(
    (a, b) => b.amount - a.amount,
  )
  const topCategory = categories[0]

  if (topCategory && topCategory.amount > 0) {
    recommendations.push({
      id: 'rec-category',
      title: `Optimise ${topCategory.category} Spending`,
      explanation: `${topCategory.category} is currently your highest expense category at ₹${topCategory.amount.toLocaleString('en-IN')}. Comparing lower-priced alternatives can reduce future spend.`,
      potentialBenefit: 'Lower average meal cost',
      actionLabel: 'Browse Affordable Food',
      actionTo: ROUTES.DISCOVER,
    })
  }

  if (overview.estimatedPotentialSavings > 0) {
    recommendations.push({
      id: 'rec-coupons',
      title: 'Check Eligible Demonstration Coupons',
      explanation:
        'Eligible demonstration offers in Smart Coupon Centre can reduce per-order costs when minimum order rules are met.',
      potentialBenefit: `Est. up to ₹${overview.estimatedPotentialSavings.toLocaleString('en-IN')} potential savings`,
      actionLabel: 'Open Smart Coupons',
      actionTo: ROUTES.COUPONS,
    })
  }

  if (kitchens.length > 0) {
    const topKitchen = kitchens[0]
    recommendations.push({
      id: 'rec-kitchen',
      title: `Explore Value Pick: ${topKitchen.restaurant}`,
      explanation: `Ranked #1 among demonstration campus kitchens with an average dish price of ₹${topKitchen.averagePrice} and ${topKitchen.rating.toFixed(1)}★ rating.`,
      potentialBenefit: `Avg. ₹${topKitchen.averagePrice}/meal`,
      actionLabel: 'View Food Options',
      actionTo: ROUTES.DISCOVER,
    })
  }

  recommendations.push({
    id: 'rec-budget',
    title:
      metrics.status === 'healthy'
        ? 'Maintain Your Daily Safe Spend'
        : 'Review Monthly Budget Allocation',
    explanation:
      metrics.remainingBudget > 0
        ? `You have ₹${metrics.remainingBudget.toLocaleString('en-IN')} remaining, giving a safe spend of ₹${metrics.dailySafeSpend.toLocaleString('en-IN')}/day.`
        : 'Your recorded expenses have exceeded your configured monthly budget. Review your targets or ask the AI Assistant for low-cost options.',
    potentialBenefit:
      metrics.remainingBudget > 0
        ? `₹${metrics.dailySafeSpend}/day target`
        : null,
    actionLabel: metrics.remainingBudget > 0 ? 'Manage Budget' : 'Ask Assistant',
    actionTo: metrics.remainingBudget > 0 ? ROUTES.BUDGET : ROUTES.ASSISTANT,
  })

  return recommendations
}

export function buildMonthlyReport(
  expenses: ExpenseRecord[],
  monthKey: string,
  monthlyBudget: number,
  verifiedRecords: VerifiedSavingsRecord[] = [],
): MonthlyReportSummary | null {
  const monthExpenses = expenses.filter((e) => e.date.startsWith(monthKey))
  if (monthExpenses.length === 0) return null

  const summary = calculateHistorySummary(monthExpenses)
  const categories = calculateCategoryBreakdown(monthExpenses).sort(
    (a, b) => b.amount - a.amount,
  )
  const topCat = categories[0]

  const [yearStr, monthStr] = monthKey.split('-')
  const monthLabel = new Date(
    Number(yearStr),
    Number(monthStr) - 1,
    1,
  ).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

  const verifiedSavings = verifiedRecords
    .filter((r) => r.verifiedAt.startsWith(monthKey))
    .reduce((sum, r) => sum + r.amount, 0)

  const budgetUtilisationPercent =
    monthlyBudget > 0
      ? Math.round((summary.totalAmountSpent / monthlyBudget) * 100)
      : 0

  return {
    monthKey,
    monthLabel,
    totalExpenditure: summary.totalAmountSpent,
    totalTransactions: summary.totalTransactions,
    averageTransactionAmount: summary.averageTransactionValue,
    highestSpendingCategory:
      topCat && topCat.amount > 0 ? topCat.category : 'None',
    budgetUtilisationPercent,
    verifiedSavings,
  }
}
