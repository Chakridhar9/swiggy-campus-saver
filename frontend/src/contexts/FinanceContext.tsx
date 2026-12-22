import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getSpendingAnalyticsApi } from '../services/modules/analyticsService'
import {
  getMyBudgetApi,
  upsertMyBudgetApi,
} from '../services/modules/budgetService'
import {
  createExpenseApi,
  deleteExpenseApi,
  listExpensesApi,
  updateExpenseApi,
} from '../services/modules/expenseService'
import type { ApiError } from '../types/api'
import type {
  BackendBudget,
  BackendBudgetStatusResponse,
  BackendBudgetUpsertPayload,
  BackendExpense,
  BackendExpenseCreatePayload,
  BackendExpenseUpdatePayload,
  BackendSpendingAnalytics,
} from '../types/financeApi'
import { useAuth } from './AuthContext'

interface FinanceContextValue {
  budgetStatus: BackendBudgetStatusResponse | null
  monthlyAnalytics: BackendSpendingAnalytics | null
  weeklyAnalytics: BackendSpendingAnalytics | null
  recentExpenses: BackendExpense[]
  isLoading: boolean
  error: string | null
  revision: number
  refreshFinanceData: () => Promise<void>
  saveBudget: (payload: BackendBudgetUpsertPayload) => Promise<BackendBudget>
  createExpense: (
    payload: BackendExpenseCreatePayload,
  ) => Promise<BackendExpense>
  updateExpense: (
    id: string,
    payload: BackendExpenseUpdatePayload,
  ) => Promise<BackendExpense>
  deleteExpense: (id: string) => Promise<void>
}

const FinanceContext = createContext<FinanceContextValue | null>(null)

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const [budgetStatus, setBudgetStatus] =
    useState<BackendBudgetStatusResponse | null>(null)
  const [monthlyAnalytics, setMonthlyAnalytics] =
    useState<BackendSpendingAnalytics | null>(null)
  const [weeklyAnalytics, setWeeklyAnalytics] =
    useState<BackendSpendingAnalytics | null>(null)
  const [recentExpenses, setRecentExpenses] = useState<BackendExpense[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)

  const refreshFinanceData = useCallback(async () => {
    if (!isAuthenticated) return
    setIsLoading(true)
    setError(null)
    try {
      const [budgetRes, monthlyRes, weeklyRes, recentRes] = await Promise.all([
        getMyBudgetApi(),
        getSpendingAnalyticsApi('monthly'),
        getSpendingAnalyticsApi('weekly'),
        listExpensesApi({ page: 1, page_size: 5, sort_order: 'desc' }),
      ])
      setBudgetStatus(budgetRes)
      setMonthlyAnalytics(monthlyRes)
      setWeeklyAnalytics(weeklyRes)
      setRecentExpenses(recentRes.items)
      setRevision((prev) => prev + 1)
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to load budget and expense data.')
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true

    async function syncOnAuthChange() {
      if (!isAuthenticated || !user?.id) {
        await Promise.resolve()
        if (!active) return
        setBudgetStatus(null)
        setMonthlyAnalytics(null)
        setWeeklyAnalytics(null)
        setRecentExpenses([])
        setError(null)
        setRevision(0)
        return
      }

      try {
        const [budgetRes, monthlyRes, weeklyRes, recentRes] = await Promise.all([
          getMyBudgetApi(),
          getSpendingAnalyticsApi('monthly'),
          getSpendingAnalyticsApi('weekly'),
          listExpensesApi({ page: 1, page_size: 5, sort_order: 'desc' }),
        ])
        if (!active) return
        setBudgetStatus(budgetRes)
        setMonthlyAnalytics(monthlyRes)
        setWeeklyAnalytics(weeklyRes)
        setRecentExpenses(recentRes.items)
        setError(null)
        setRevision((prev) => prev + 1)
      } catch (err) {
        if (!active) return
        const apiErr = err as ApiError
        setError(apiErr.message || 'Unable to load budget and expense data.')
      }
    }

    void syncOnAuthChange()
    return () => {
      active = false
    }
  }, [isAuthenticated, user?.id])

  const saveBudget = useCallback(
    async (payload: BackendBudgetUpsertPayload): Promise<BackendBudget> => {
      const saved = await upsertMyBudgetApi(payload)
      await refreshFinanceData()
      return saved
    },
    [refreshFinanceData],
  )

  const createExpense = useCallback(
    async (payload: BackendExpenseCreatePayload): Promise<BackendExpense> => {
      const created = await createExpenseApi(payload)
      await refreshFinanceData()
      return created
    },
    [refreshFinanceData],
  )

  const updateExpense = useCallback(
    async (
      id: string,
      payload: BackendExpenseUpdatePayload,
    ): Promise<BackendExpense> => {
      const updated = await updateExpenseApi(id, payload)
      await refreshFinanceData()
      return updated
    },
    [refreshFinanceData],
  )

  const deleteExpense = useCallback(
    async (id: string): Promise<void> => {
      await deleteExpenseApi(id)
      await refreshFinanceData()
    },
    [refreshFinanceData],
  )

  const value = useMemo<FinanceContextValue>(
    () => ({
      budgetStatus,
      monthlyAnalytics,
      weeklyAnalytics,
      recentExpenses,
      isLoading,
      error,
      revision,
      refreshFinanceData,
      saveBudget,
      createExpense,
      updateExpense,
      deleteExpense,
    }),
    [
      budgetStatus,
      monthlyAnalytics,
      weeklyAnalytics,
      recentExpenses,
      isLoading,
      error,
      revision,
      refreshFinanceData,
      saveBudget,
      createExpense,
      updateExpense,
      deleteExpense,
    ],
  )

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext)
  if (!ctx) {
    throw new Error('useFinance must be used within a FinanceProvider')
  }
  return ctx
}
