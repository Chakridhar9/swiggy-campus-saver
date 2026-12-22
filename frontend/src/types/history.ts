import type {
  ExpenseCategory,
  ExpenseSortBy,
  PaymentMethod,
} from './budget'

export type DateFilterPreset =
  | 'all'
  | 'today'
  | 'last-7-days'
  | 'last-30-days'
  | 'this-month'
  | 'custom'

export type AmountFilterPreset =
  | 'all'
  | 'below-100'
  | '100-200'
  | '200-500'
  | 'above-500'
  | 'custom'

export interface HistoryFilterState {
  searchQuery: string
  datePreset: DateFilterPreset
  customStartDate: string
  customEndDate: string
  category: ExpenseCategory | 'All'
  amountPreset: AmountFilterPreset
  customMinAmount: string
  customMaxAmount: string
  paymentMethod: PaymentMethod | 'All'
  sortBy: ExpenseSortBy
}

export interface HistorySummaryStats {
  totalTransactions: number
  totalAmountSpent: number
  averageTransactionValue: number
  highestTransaction: number
}

export interface MonthlyTrendPoint {
  monthKey: string
  monthLabel: string
  amount: number
}

export interface PaymentMethodPoint {
  method: PaymentMethod
  amount: number
  count: number
  color: string
}
