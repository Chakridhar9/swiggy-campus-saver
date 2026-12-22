export type ExpenseCategory =
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Snacks'
  | 'Beverages'
  | 'Other'

export type PaymentMethod =
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Cash'
  | 'Campus Wallet'

export type ExpenseSortBy =
  | 'date-desc'
  | 'date-asc'
  | 'amount-desc'
  | 'amount-asc'

export interface BudgetSettingsData {
  monthlyBudget: number
  weeklyTarget: number | null
}

export interface ExpenseRecord {
  id: string
  title: string
  amount: number
  category: ExpenseCategory
  date: string
  merchant: string
  paymentMethod: PaymentMethod
  description?: string
}

export type BudgetHealthStatus = 'healthy' | 'warning' | 'exceeded'

export interface BudgetMetrics {
  monthlyBudget: number
  totalSpent: number
  remainingBudget: number
  utilisationPercent: number
  remainingDaysInMonth: number
  dailySafeSpend: number
  status: BudgetHealthStatus
}

export interface BudgetAlertItem {
  id: string
  level: 'info' | 'warning' | 'danger'
  title: string
  message: string
}

export interface CategorySpendingPoint {
  category: ExpenseCategory
  amount: number
  color: string
}

export interface WeeklySpendingPoint {
  day: string
  amount: number
}
