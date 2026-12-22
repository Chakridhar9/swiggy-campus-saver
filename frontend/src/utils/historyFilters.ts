import { PAYMENT_METHODS } from '../constants/budgetDemoData'
import type { ExpenseRecord, PaymentMethod } from '../types/budget'
import type {
  HistoryFilterState,
  HistorySummaryStats,
  MonthlyTrendPoint,
  PaymentMethodPoint,
} from '../types/history'

export const DEFAULT_HISTORY_FILTERS: HistoryFilterState = {
  searchQuery: '',
  datePreset: 'all',
  customStartDate: '',
  customEndDate: '',
  category: 'All',
  amountPreset: 'all',
  customMinAmount: '',
  customMaxAmount: '',
  paymentMethod: 'All',
  sortBy: 'date-desc',
}

const PAYMENT_METHOD_COLORS: Record<PaymentMethod, string> = {
  UPI: '#FC8019',
  'Debit Card': '#282C3F',
  'Credit Card': '#3B82F6',
  Cash: '#16A34A',
  'Campus Wallet': '#F59E0B',
}

export function calculateHistorySummary(
  expenses: ExpenseRecord[],
): HistorySummaryStats {
  const totalTransactions = expenses.length
  if (totalTransactions === 0) {
    return {
      totalTransactions: 0,
      totalAmountSpent: 0,
      averageTransactionValue: 0,
      highestTransaction: 0,
    }
  }

  let totalAmountSpent = 0
  let highestTransaction = 0

  for (const item of expenses) {
    totalAmountSpent += item.amount
    if (item.amount > highestTransaction) {
      highestTransaction = item.amount
    }
  }

  return {
    totalTransactions,
    totalAmountSpent,
    averageTransactionValue: Math.round(totalAmountSpent / totalTransactions),
    highestTransaction,
  }
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function matchesDateFilter(
  itemDate: string,
  filters: HistoryFilterState,
  referenceDate: Date,
): boolean {
  const todayIso = toIsoDate(referenceDate)

  switch (filters.datePreset) {
    case 'today':
      return itemDate === todayIso
    case 'last-7-days': {
      const start = new Date(referenceDate)
      start.setDate(start.getDate() - 6)
      return itemDate >= toIsoDate(start) && itemDate <= todayIso
    }
    case 'last-30-days': {
      const start = new Date(referenceDate)
      start.setDate(start.getDate() - 29)
      return itemDate >= toIsoDate(start) && itemDate <= todayIso
    }
    case 'this-month': {
      const monthPrefix = todayIso.slice(0, 7)
      return itemDate.startsWith(monthPrefix)
    }
    case 'custom': {
      if (filters.customStartDate && itemDate < filters.customStartDate) {
        return false
      }
      if (filters.customEndDate && itemDate > filters.customEndDate) {
        return false
      }
      return true
    }
    case 'all':
    default:
      return true
  }
}

function matchesAmountFilter(
  amount: number,
  filters: HistoryFilterState,
): boolean {
  switch (filters.amountPreset) {
    case 'below-100':
      return amount < 100
    case '100-200':
      return amount >= 100 && amount <= 200
    case '200-500':
      return amount > 200 && amount <= 500
    case 'above-500':
      return amount > 500
    case 'custom': {
      const min =
        filters.customMinAmount.trim() !== ''
          ? Number(filters.customMinAmount)
          : 0
      const max =
        filters.customMaxAmount.trim() !== ''
          ? Number(filters.customMaxAmount)
          : Infinity
      if (Number.isFinite(min) && amount < min) return false
      if (Number.isFinite(max) && amount > max) return false
      return true
    }
    case 'all':
    default:
      return true
  }
}

export function filterAndSortHistory(
  expenses: ExpenseRecord[],
  filters: HistoryFilterState,
  referenceDate: Date = new Date(),
): ExpenseRecord[] {
  const query = filters.searchQuery.trim().toLowerCase()

  const filtered = expenses.filter((item) => {
    if (query) {
      const matches =
        item.title.toLowerCase().includes(query) ||
        item.merchant.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description?.toLowerCase().includes(query) ?? false)
      if (!matches) return false
    }

    if (filters.category !== 'All' && item.category !== filters.category) {
      return false
    }

    if (
      filters.paymentMethod !== 'All' &&
      item.paymentMethod !== filters.paymentMethod
    ) {
      return false
    }

    if (!matchesDateFilter(item.date, filters, referenceDate)) {
      return false
    }

    if (!matchesAmountFilter(item.amount, filters)) {
      return false
    }

    return true
  })

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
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

export function paginateItems<T>(
  items: T[],
  currentPage: number,
  pageSize: number,
): { paginatedItems: T[]; totalPages: number; safePage: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safePage - 1) * pageSize
  return {
    paginatedItems: items.slice(startIndex, startIndex + pageSize),
    totalPages,
    safePage,
  }
}

export function calculateMonthlySpendingTrend(
  expenses: ExpenseRecord[],
): MonthlyTrendPoint[] {
  const byMonth = new Map<string, number>()

  for (const item of expenses) {
    const monthKey = item.date.slice(0, 7)
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue
    byMonth.set(monthKey, (byMonth.get(monthKey) ?? 0) + item.amount)
  }

  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, amount]) => {
      const [yearStr, monthStr] = monthKey.split('-')
      const dateObj = new Date(Number(yearStr), Number(monthStr) - 1, 1)
      const monthLabel = dateObj.toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
      return { monthKey, monthLabel, amount }
    })
}

export function calculatePaymentMethodDistribution(
  expenses: ExpenseRecord[],
): PaymentMethodPoint[] {
  const map = new Map<PaymentMethod, { amount: number; count: number }>()
  for (const method of PAYMENT_METHODS) {
    map.set(method, { amount: 0, count: 0 })
  }

  for (const item of expenses) {
    const existing = map.get(item.paymentMethod) ?? { amount: 0, count: 0 }
    map.set(item.paymentMethod, {
      amount: existing.amount + item.amount,
      count: existing.count + 1,
    })
  }

  return PAYMENT_METHODS.map((method) => {
    const entry = map.get(method) ?? { amount: 0, count: 0 }
    return {
      method,
      amount: entry.amount,
      count: entry.count,
      color: PAYMENT_METHOD_COLORS[method],
    }
  })
}
