import { History, Loader2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { HistoryOverviewCards } from '../../components/history/HistoryOverviewCards'
import { HistoryPagination } from '../../components/history/HistoryPagination'
import { SpendingHistoryCharts } from '../../components/history/SpendingHistoryCharts'
import { TransactionCard } from '../../components/history/TransactionCard'
import { TransactionDetailsModal } from '../../components/history/TransactionDetailsModal'
import { TransactionFilters } from '../../components/history/TransactionFilters'
import { TransactionTable } from '../../components/history/TransactionTable'
import { ROUTES } from '../../constants/routes'
import { useFinance } from '../../contexts/FinanceContext'
import { listExpensesApi } from '../../services/modules/expenseService'
import type { ApiError } from '../../types/api'
import type { ExpenseRecord } from '../../types/budget'
import { toAmount } from '../../types/financeApi'
import type { HistoryFilterState } from '../../types/history'
import { calculateCategoryBreakdown } from '../../utils/budgetCalculations'
import { mapBackendExpenseToRecord } from '../../utils/financeMappers'
import { exportTransactionsToCsv } from '../../utils/historyExport'
import {
  calculateHistorySummary,
  calculateMonthlySpendingTrend,
  calculatePaymentMethodDistribution,
  DEFAULT_HISTORY_FILTERS,
} from '../../utils/historyFilters'

const PAGE_SIZE = 10

function resolveDateRange(filters: HistoryFilterState): {
  start_date?: string
  end_date?: string
} {
  const now = new Date()
  const todayIso = now.toISOString().slice(0, 10)
  if (filters.datePreset === 'today') {
    return { start_date: todayIso, end_date: todayIso }
  }
  if (filters.datePreset === 'last-7-days') {
    const start = new Date(now)
    start.setDate(start.getDate() - 6)
    return { start_date: start.toISOString().slice(0, 10), end_date: todayIso }
  }
  if (filters.datePreset === 'last-30-days') {
    const start = new Date(now)
    start.setDate(start.getDate() - 29)
    return { start_date: start.toISOString().slice(0, 10), end_date: todayIso }
  }
  if (filters.datePreset === 'this-month') {
    return {
      start_date: `${todayIso.slice(0, 7)}-01`,
      end_date: todayIso,
    }
  }
  if (filters.datePreset === 'custom') {
    return {
      start_date: filters.customStartDate || undefined,
      end_date: filters.customEndDate || undefined,
    }
  }
  return {}
}

export function HistoryPage() {
  const { revision } = useFinance()
  const [filters, setFilters] = useState<HistoryFilterState>(
    DEFAULT_HISTORY_FILTERS,
  )
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [paginatedRecords, setPaginatedRecords] = useState<ExpenseRecord[]>([])
  const [allMatchingForSummary, setAllMatchingForSummary] = useState<
    ExpenseRecord[]
  >([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTransaction, setSelectedTransaction] =
    useState<ExpenseRecord | null>(null)
  const [exportFeedback, setExportFeedback] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function loadHistoryList() {
      try {
        const { start_date, end_date } = resolveDateRange(filters)
        const [pageRes, summaryRes] = await Promise.all([
          listExpensesApi({
            page: currentPage,
            page_size: PAGE_SIZE,
            start_date,
            end_date,
            category: filters.category === 'All' ? undefined : filters.category,
            sort_order: filters.sortBy === 'date-asc' ? 'asc' : 'desc',
            search: filters.searchQuery.trim() || undefined,
          }),
          listExpensesApi({
            page: 1,
            page_size: 100,
            start_date,
            end_date,
            category: filters.category === 'All' ? undefined : filters.category,
            sort_order: filters.sortBy === 'date-asc' ? 'asc' : 'desc',
            search: filters.searchQuery.trim() || undefined,
          }),
        ])
        if (!active) return

        const mapAndFilterClient = (items: typeof pageRes.items) => {
          let mapped = items.map(mapBackendExpenseToRecord)
          if (filters.paymentMethod !== 'All') {
            mapped = mapped.filter(
              (m) => m.paymentMethod === filters.paymentMethod,
            )
          }
          if (filters.amountPreset === 'below-100') {
            mapped = mapped.filter((m) => m.amount < 100)
          } else if (filters.amountPreset === '100-200') {
            mapped = mapped.filter((m) => m.amount >= 100 && m.amount <= 200)
          } else if (filters.amountPreset === '200-500') {
            mapped = mapped.filter((m) => m.amount > 200 && m.amount <= 500)
          } else if (filters.amountPreset === 'above-500') {
            mapped = mapped.filter((m) => m.amount > 500)
          } else if (filters.amountPreset === 'custom') {
            const min = filters.customMinAmount
              ? toAmount(filters.customMinAmount)
              : 0
            const max = filters.customMaxAmount
              ? toAmount(filters.customMaxAmount)
              : Infinity
            mapped = mapped.filter((m) => m.amount >= min && m.amount <= max)
          }

          if (filters.sortBy === 'amount-desc') {
            mapped = [...mapped].sort((a, b) => b.amount - a.amount)
          } else if (filters.sortBy === 'amount-asc') {
            mapped = [...mapped].sort((a, b) => a.amount - b.amount)
          }
          return mapped
        }

        setPaginatedRecords(mapAndFilterClient(pageRes.items))
        setTotalPages(pageRes.total_pages)
        setTotalItems(pageRes.total)
        setAllMatchingForSummary(mapAndFilterClient(summaryRes.items))
        setError(null)
      } catch (err) {
        if (!active) return
        const apiErr = err as ApiError
        setError(apiErr.message || 'Failed to load spending history.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadHistoryList()
    return () => {
      active = false
    }
  }, [filters, currentPage, revision])

  const summaryStats = useMemo(
    () => calculateHistorySummary(allMatchingForSummary),
    [allMatchingForSummary],
  )
  const monthlyTrend = useMemo(
    () => calculateMonthlySpendingTrend(allMatchingForSummary),
    [allMatchingForSummary],
  )
  const categoryData = useMemo(
    () => calculateCategoryBreakdown(allMatchingForSummary),
    [allMatchingForSummary],
  )
  const paymentData = useMemo(
    () => calculatePaymentMethodDistribution(allMatchingForSummary),
    [allMatchingForSummary],
  )

  function handleUpdateFilter<K extends keyof HistoryFilterState>(
    key: K,
    value: HistoryFilterState[K],
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setCurrentPage(1)
    setExportFeedback(null)
  }

  function handleResetAll() {
    setFilters(DEFAULT_HISTORY_FILTERS)
    setCurrentPage(1)
    setExportFeedback(null)
  }

  function handleExportCsv() {
    const result = exportTransactionsToCsv(allMatchingForSummary)
    if (result.exportedCount === 0) {
      setExportFeedback('No filtered transactions available to export.')
      return
    }
    setExportFeedback(
      `Exported ${result.exportedCount} backend ${result.exportedCount === 1 ? 'transaction' : 'transactions'} to ${result.filename}.`,
    )
    setTimeout(() => setExportFeedback(null), 4000)
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
              Spending History &amp; Transactions
            </h1>
            <p className="mt-1 text-sm text-brand-charcoal/70">
              Inspect, filter, and export your recorded campus meal expenses.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-success/12 px-3 py-1 text-xs font-semibold text-brand-success">
              Synced with PostgreSQL
            </span>
            <Link
              to={ROUTES.BUDGET}
              className="rounded-xl bg-brand-orange px-3.5 py-2 text-xs font-bold text-brand-white hover:opacity-95"
            >
              Manage Expenses
            </Link>
          </div>
        </div>
      </section>

      <HistoryOverviewCards stats={summaryStats} />

      <TransactionFilters
        filters={filters}
        onUpdateFilter={handleUpdateFilter}
        onResetAll={handleResetAll}
        onExportCsv={handleExportCsv}
        exportFeedback={exportFeedback}
        filteredCount={allMatchingForSummary.length}
      />

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10">
          <Loader2
            className="h-5 w-5 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="ml-2 text-xs font-semibold text-brand-charcoal/70">
            Loading transactions...
          </span>
        </div>
      ) : paginatedRecords.length === 0 ? (
        <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
            <History className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-brand-charcoal">
            No matching transactions found
          </h2>
          <p className="mt-1 text-sm text-brand-charcoal/65">
            Add expenses on My Budget or adjust your active filters.
          </p>
          <button
            type="button"
            onClick={handleResetAll}
            className="mt-4 rounded-xl bg-brand-orange px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
          >
            Reset All Filters
          </button>
        </section>
      ) : (
        <section aria-label="Transactions list" className="space-y-4">
          <TransactionTable
            transactions={paginatedRecords}
            onSelectTransaction={setSelectedTransaction}
          />

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {paginatedRecords.map((item) => (
              <TransactionCard
                key={item.id}
                transaction={item}
                onSelect={setSelectedTransaction}
              />
            ))}
          </div>

          <HistoryPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </section>
      )}

      <SpendingHistoryCharts
        monthlyTrend={monthlyTrend}
        categoryData={categoryData}
        paymentData={paymentData}
      />

      <TransactionDetailsModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  )
}
