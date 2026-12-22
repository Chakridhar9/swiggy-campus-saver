export type AlertLevel = 'info' | 'warning' | 'danger'

export interface BackendBudgetAlert {
  level: AlertLevel
  threshold_percent: number
  title: string
  message: string
}

export interface BackendBudget {
  id: string
  user_id: string
  monthly_limit: string | number
  daily_limit: string | number | null
  weekly_limit: string | number | null
  currency: string
  start_date: string
  current_month_spending: string | number
  remaining_budget: string | number
  utilisation_percentage: string | number
  alerts: BackendBudgetAlert[]
  created_at: string
  updated_at: string
}

export interface BackendBudgetStatusResponse {
  exists: boolean
  budget: BackendBudget | null
  message: string
}

export interface BackendBudgetUpsertPayload {
  monthly_limit: number
  daily_limit?: number | null
  weekly_limit?: number | null
  currency?: string
  start_date: string
}

export interface BackendExpense {
  id: string
  user_id: string
  amount: string | number
  category: string
  description: string | null
  merchant_name: string | null
  expense_date: string
  payment_method: string | null
  source: string
  created_at: string
  updated_at: string
}

export interface BackendExpenseCreatePayload {
  amount: number
  category: string
  description?: string | null
  merchant_name?: string | null
  expense_date: string
  payment_method?: string | null
}

export type BackendExpenseUpdatePayload = BackendExpenseCreatePayload

export interface BackendPaginatedExpenses {
  items: BackendExpense[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ExpenseQueryParams {
  page?: number
  page_size?: number
  start_date?: string
  end_date?: string
  category?: string
  sort_order?: 'asc' | 'desc'
  search?: string
}

export type AnalyticsPeriod = 'daily' | 'weekly' | 'monthly'

export interface BackendCategorySpendingItem {
  category: string
  total_amount: string | number
  expense_count: number
}

export interface BackendDailySpendingItem {
  expense_date: string
  total_amount: string | number
  expense_count: number
}

export interface BackendSpendingAnalytics {
  period: AnalyticsPeriod
  start_date: string
  end_date: string
  total_spending: string | number
  expense_count: number
  average_expense: string | number
  category_breakdown: BackendCategorySpendingItem[]
  daily_breakdown: BackendDailySpendingItem[]
  monthly_budget_limit: string | number | null
  remaining_monthly_budget: string | number | null
  budget_utilisation_percentage: string | number | null
  alerts: BackendBudgetAlert[]
}

export function toAmount(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}
