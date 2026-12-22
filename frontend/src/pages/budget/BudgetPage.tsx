import { Loader2, RefreshCw, Wallet } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AddExpenseModal } from '../../components/budget/AddExpenseModal'
import { BudgetAlerts } from '../../components/budget/BudgetAlerts'
import { BudgetOverviewCards } from '../../components/budget/BudgetOverviewCards'
import { BudgetProgress } from '../../components/budget/BudgetProgress'
import { BudgetSettings } from '../../components/budget/BudgetSettings'
import { DailySpendingInsight } from '../../components/budget/DailySpendingInsight'
import { ExpenseFilters } from '../../components/budget/ExpenseFilters'
import { ExpenseList } from '../../components/budget/ExpenseList'
import { SpendingCharts } from '../../components/budget/SpendingCharts'
import { useFinance } from '../../contexts/FinanceContext'
import { listExpensesApi } from '../../services/modules/expenseService'
import type { ApiError } from '../../types/api'
import type {
  ExpenseCategory,
  ExpenseRecord,
  ExpenseSortBy,
} from '../../types/budget'
import type {
  BackendBudgetUpsertPayload,
  BackendExpenseCreatePayload,
} from '../../types/financeApi'
import {
  mapAnalyticsCategoryData,
  mapAnalyticsWeeklyData,
  mapBackendAlerts,
  mapBackendBudgetToMetrics,
  mapBackendExpenseToRecord,
} from '../../utils/financeMappers'

export function BudgetPage() {
  const {
    budgetStatus,
    monthlyAnalytics,
    weeklyAnalytics,
    isLoading: financeLoading,
    error: financeError,
    revision,
    refreshFinanceData,
    saveBudget,
    createExpense,
    updateExpense,
    deleteExpense,
  } = useFinance()

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([])
  const [expensesLoading, setExpensesLoading] = useState(false)
  const [expensesError, setExpensesError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<
    ExpenseCategory | 'All'
  >('All')
  const [sortBy, setSortBy] = useState<ExpenseSortBy>('date-desc')

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(
    null,
  )

  useEffect(() => {
    let active = true

    async function loadExpensesList() {
      try {
        const response = await listExpensesApi({
          page: 1,
          page_size: 50,
          category: selectedCategory === 'All' ? undefined : selectedCategory,
          search: searchQuery.trim() || undefined,
          sort_order: sortBy === 'date-asc' ? 'asc' : 'desc',
        })
        if (!active) return
        let mapped = response.items.map(mapBackendExpenseToRecord)
        if (sortBy === 'amount-desc') {
          mapped = [...mapped].sort((a, b) => b.amount - a.amount)
        } else if (sortBy === 'amount-asc') {
          mapped = [...mapped].sort((a, b) => a.amount - b.amount)
        }
        setExpenses(mapped)
        setExpensesError(null)
      } catch (err) {
        if (!active) return
        const apiErr = err as ApiError
        setExpensesError(apiErr.message || 'Failed to load expenses.')
      } finally {
        if (active) setExpensesLoading(false)
      }
    }

    void loadExpensesList()
    return () => {
      active = false
    }
  }, [selectedCategory, searchQuery, sortBy, revision])

  const budget = budgetStatus?.budget ?? null
  const metrics = useMemo(() => mapBackendBudgetToMetrics(budget), [budget])
  const alerts = useMemo(() => mapBackendAlerts(budget), [budget])
  const categoryData = useMemo(
    () => mapAnalyticsCategoryData(monthlyAnalytics),
    [monthlyAnalytics],
  )
  const weeklyData = useMemo(
    () => mapAnalyticsWeeklyData(weeklyAnalytics),
    [weeklyAnalytics],
  )

  async function handleSaveSettings(payload: BackendBudgetUpsertPayload) {
    await saveBudget(payload)
  }

  async function handleSaveExpense(
    payload: BackendExpenseCreatePayload,
    existingId?: string,
  ) {
    if (existingId) {
      await updateExpense(existingId, payload)
    } else {
      await createExpense(payload)
    }
  }

  async function handleDeleteExpense(id: string) {
    await deleteExpense(id)
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
              My Budget &amp; Expense Management
            </h1>
            <p className="mt-1 text-sm text-brand-charcoal/70">
              Manage your monthly campus food budget and track meal expenses.
            </p>
          </div>
          <span className="rounded-full bg-brand-success/12 px-3 py-1 text-xs font-semibold text-brand-success">
            Synced with PostgreSQL
          </span>
        </div>
      </section>

      {financeError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-5 py-3.5 text-xs font-semibold text-red-700"
        >
          <span>{financeError}</span>
          <button
            type="button"
            onClick={() => void refreshFinanceData()}
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-white hover:bg-red-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      {financeLoading && !budgetStatus ? (
        <div className="flex items-center justify-center rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10">
          <Loader2
            className="h-6 w-6 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="ml-2.5 text-sm font-semibold text-brand-charcoal">
            Loading budget &amp; expenses...
          </span>
        </div>
      ) : null}

      {budgetStatus && !budgetStatus.exists ? (
        <section className="rounded-2xl border border-dashed border-brand-orange/50 bg-brand-white p-6 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-3 text-base font-bold text-brand-charcoal">
            No Monthly Budget Configured Yet
          </h2>
          <p className="mt-1 text-xs text-brand-charcoal/65 sm:text-sm">
            Set your monthly campus food budget below to track remaining balance,
            daily safe spend, and threshold alerts.
          </p>
        </section>
      ) : null}

      {budget ? (
        <>
          <BudgetOverviewCards metrics={metrics} />
          {alerts.length > 0 ? <BudgetAlerts alerts={alerts} /> : null}
          <BudgetProgress metrics={metrics} />
          <DailySpendingInsight metrics={metrics} />
        </>
      ) : null}

      <BudgetSettings
        key={budget?.updated_at ?? 'no-budget'}
        budget={budget}
        dailySafeSpend={metrics.dailySafeSpend}
        onSaveSettings={handleSaveSettings}
      />

      <SpendingCharts categoryData={categoryData} weeklyData={weeklyData} />

      <section
        aria-label="Expense management"
        className="space-y-4 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
      >
        <ExpenseFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onOpenAddModal={() => {
            setEditingExpense(null)
            setIsExpenseModalOpen(true)
          }}
          resultCount={expenses.length}
        />

        {expensesError ? (
          <p role="alert" className="text-xs font-semibold text-red-600">
            {expensesError}
          </p>
        ) : null}

        {expensesLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2
              className="h-5 w-5 animate-spin text-brand-orange"
              aria-hidden="true"
            />
            <span className="ml-2 text-xs font-semibold text-brand-charcoal/70">
              Loading recorded expenses...
            </span>
          </div>
        ) : (
          <ExpenseList
            expenses={expenses}
            onEdit={(expense) => {
              setEditingExpense(expense)
              setIsExpenseModalOpen(true)
            }}
            onDelete={(id) => {
              void handleDeleteExpense(id)
            }}
            onOpenAddModal={() => {
              setEditingExpense(null)
              setIsExpenseModalOpen(true)
            }}
          />
        )}
      </section>

      {isExpenseModalOpen ? (
        <AddExpenseModal
          key={editingExpense?.id ?? 'new-expense'}
          isOpen={isExpenseModalOpen}
          editingExpense={editingExpense}
          onClose={() => {
            setIsExpenseModalOpen(false)
            setEditingExpense(null)
          }}
          onSave={handleSaveExpense}
        />
      ) : null}
    </div>
  )
}
