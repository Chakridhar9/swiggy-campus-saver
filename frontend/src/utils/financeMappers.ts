import { CATEGORY_COLORS } from '../constants/budgetDemoData'
import type {
  BudgetAlertItem,
  BudgetMetrics,
  CategorySpendingPoint,
  ExpenseCategory,
  ExpenseRecord,
  PaymentMethod,
  WeeklySpendingPoint,
} from '../types/budget'
import type {
  BackendBudget,
  BackendExpense,
  BackendSpendingAnalytics,
} from '../types/financeApi'
import { toAmount } from '../types/financeApi'
import { getRemainingDaysInMonth } from './budgetCalculations'

export function mapBackendExpenseToRecord(item: BackendExpense): ExpenseRecord {
  const title = item.description?.trim() || `${item.category} Expense`
  return {
    id: item.id,
    title,
    amount: toAmount(item.amount),
    category: (item.category as ExpenseCategory) || 'Other',
    date: item.expense_date,
    merchant: item.merchant_name?.trim() || 'Manual Entry',
    paymentMethod: (item.payment_method as PaymentMethod) || 'UPI',
    description: item.description ?? undefined,
  }
}

export function mapBackendBudgetToMetrics(
  budget: BackendBudget | null,
): BudgetMetrics {
  const remainingDaysInMonth = getRemainingDaysInMonth()
  if (!budget) {
    return {
      monthlyBudget: 0,
      totalSpent: 0,
      remainingBudget: 0,
      utilisationPercent: 0,
      remainingDaysInMonth,
      dailySafeSpend: 0,
      status: 'healthy',
    }
  }

  const monthlyBudget = toAmount(budget.monthly_limit)
  const totalSpent = toAmount(budget.current_month_spending)
  const remainingBudget = toAmount(budget.remaining_budget)
  const utilisationPercent = Math.round(toAmount(budget.utilisation_percentage))
  const dailySafeSpend =
    remainingBudget > 0
      ? Math.round(remainingBudget / remainingDaysInMonth)
      : 0

  let status: BudgetMetrics['status'] = 'healthy'
  if (totalSpent > monthlyBudget && monthlyBudget > 0) {
    status = 'exceeded'
  } else if (utilisationPercent >= 75) {
    status = 'warning'
  }

  return {
    monthlyBudget,
    totalSpent,
    remainingBudget,
    utilisationPercent,
    remainingDaysInMonth,
    dailySafeSpend,
    status,
  }
}

export function mapBackendAlerts(budget: BackendBudget | null): BudgetAlertItem[] {
  if (!budget || budget.alerts.length === 0) return []
  return budget.alerts.map((a) => ({
    id: `alert-${a.threshold_percent}`,
    level: a.level,
    title: a.title,
    message: a.message,
  }))
}

export function mapAnalyticsCategoryData(
  analytics: BackendSpendingAnalytics | null,
): CategorySpendingPoint[] {
  if (!analytics) return []
  return analytics.category_breakdown.map((item) => {
    const cat = item.category as ExpenseCategory
    return {
      category: cat,
      amount: toAmount(item.total_amount),
      color: CATEGORY_COLORS[cat] ?? '#8B5CF6',
    }
  })
}

export function mapAnalyticsWeeklyData(
  analytics: BackendSpendingAnalytics | null,
): WeeklySpendingPoint[] {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const totals = new Map<string, number>(days.map((d) => [d, 0]))

  if (analytics) {
    for (const point of analytics.daily_breakdown) {
      const parsed = new Date(`${point.expense_date}T00:00:00`)
      if (Number.isNaN(parsed.getTime())) continue
      const jsDay = parsed.getDay()
      const idx = jsDay === 0 ? 6 : jsDay - 1
      const label = days[idx]
      totals.set(label, (totals.get(label) ?? 0) + toAmount(point.total_amount))
    }
  }

  return days.map((day) => ({
    day,
    amount: totals.get(day) ?? 0,
  }))
}
