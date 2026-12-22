import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
} from '../constants/budgetDemoData'
import type {
  BudgetAlertItem,
  BudgetHealthStatus,
  BudgetMetrics,
  CategorySpendingPoint,
  ExpenseCategory,
  ExpenseRecord,
  ExpenseSortBy,
  WeeklySpendingPoint,
} from '../types/budget'

const WEEKDAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function getRemainingDaysInMonth(
  referenceDate: Date = new Date(),
): number {
  const year = referenceDate.getFullYear()
  const month = referenceDate.getMonth()
  const totalDays = new Date(year, month + 1, 0).getDate()
  const currentDay = referenceDate.getDate()
  return Math.max(1, totalDays - currentDay + 1)
}

export function calculateBudgetMetrics(
  monthlyBudget: number,
  expenses: ExpenseRecord[],
  referenceDate: Date = new Date(),
): BudgetMetrics {
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0)
  const remainingBudget = monthlyBudget - totalSpent
  const remainingDaysInMonth = getRemainingDaysInMonth(referenceDate)
  const dailySafeSpend =
    remainingBudget > 0
      ? Math.round(remainingBudget / remainingDaysInMonth)
      : 0

  const utilisationPercent =
    monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0

  let status: BudgetHealthStatus = 'healthy'
  if (totalSpent > monthlyBudget) {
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

export function getBudgetAlerts(metrics: BudgetMetrics): BudgetAlertItem[] {
  const { totalSpent, monthlyBudget, utilisationPercent, remainingBudget } =
    metrics

  if (totalSpent > monthlyBudget) {
    const overBy = Math.abs(remainingBudget)
    return [
      {
        id: 'budget-exceeded',
        level: 'danger',
        title: 'Budget Exceeded',
        message: `Your budget has been exceeded by ₹${overBy.toLocaleString('en-IN')} (${utilisationPercent}% used).`,
      },
    ]
  }

  if (utilisationPercent >= 90) {
    return [
      {
        id: 'budget-near-limit',
        level: 'danger',
        title: 'Approaching Monthly Limit',
        message: `You are approaching your monthly budget limit (${utilisationPercent}% used).`,
      },
    ]
  }

  if (utilisationPercent >= 75) {
    return [
      {
        id: 'budget-75',
        level: 'warning',
        title: '75% Budget Threshold Reached',
        message: `You have used ${utilisationPercent}% of your monthly budget.`,
      },
    ]
  }

  if (utilisationPercent >= 50) {
    return [
      {
        id: 'budget-50',
        level: 'info',
        title: 'Mid-Month Budget Check',
        message: `You have used ${utilisationPercent}% of your monthly budget.`,
      },
    ]
  }

  return [
    {
      id: 'budget-healthy',
      level: 'info',
      title: 'Healthy Budget Pace',
      message: `You have used ${utilisationPercent}% of your monthly budget and are well within your target.`,
    },
  ]
}

export function calculateCategoryBreakdown(
  expenses: ExpenseRecord[],
): CategorySpendingPoint[] {
  const totals = new Map<ExpenseCategory, number>()
  for (const cat of EXPENSE_CATEGORIES) {
    totals.set(cat, 0)
  }

  for (const expense of expenses) {
    totals.set(
      expense.category,
      (totals.get(expense.category) ?? 0) + expense.amount,
    )
  }

  return EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount: totals.get(category) ?? 0,
    color: CATEGORY_COLORS[category],
  }))
}

export function calculateWeeklySpending(
  expenses: ExpenseRecord[],
): WeeklySpendingPoint[] {
  const totals = new Map<string, number>()
  for (const day of WEEKDAY_ORDER) {
    totals.set(day, 0)
  }

  for (const expense of expenses) {
    const parsed = new Date(`${expense.date}T00:00:00`)
    if (Number.isNaN(parsed.getTime())) continue
    const jsDay = parsed.getDay() // 0 = Sun, 1 = Mon ... 6 = Sat
    const weekdayIndex = jsDay === 0 ? 6 : jsDay - 1
    const label = WEEKDAY_ORDER[weekdayIndex]
    totals.set(label, (totals.get(label) ?? 0) + expense.amount)
  }

  return WEEKDAY_ORDER.map((day) => ({
    day,
    amount: totals.get(day) ?? 0,
  }))
}

export function filterAndSortExpenses(
  expenses: ExpenseRecord[],
  params: {
    searchQuery: string
    category: ExpenseCategory | 'All'
    sortBy: ExpenseSortBy
  },
): ExpenseRecord[] {
  const query = params.searchQuery.trim().toLowerCase()

  const filtered = expenses.filter((item) => {
    if (params.category !== 'All' && item.category !== params.category) {
      return false
    }
    if (query) {
      const matches =
        item.title.toLowerCase().includes(query) ||
        item.merchant.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description?.toLowerCase().includes(query) ?? false)
      if (!matches) return false
    }
    return true
  })

  return [...filtered].sort((a, b) => {
    switch (params.sortBy) {
      case 'date-asc':
        return a.date.localeCompare(b.date)
      case 'amount-desc':
        return b.amount - a.amount
      case 'amount-asc':
        return a.amount - b.amount
      case 'date-desc':
      default:
        return b.date.localeCompare(a.date)
    }
  })
}
