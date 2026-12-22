import { Download, RotateCcw, Search, X } from 'lucide-react'
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
} from '../../constants/budgetDemoData'
import type { ExpenseCategory, ExpenseSortBy, PaymentMethod } from '../../types/budget'
import type {
  AmountFilterPreset,
  DateFilterPreset,
  HistoryFilterState,
} from '../../types/history'

interface TransactionFiltersProps {
  filters: HistoryFilterState
  onUpdateFilter: <K extends keyof HistoryFilterState>(
    key: K,
    value: HistoryFilterState[K],
  ) => void
  onResetAll: () => void
  onExportCsv: () => void
  exportFeedback: string | null
  filteredCount: number
}

const DATE_PRESETS: { value: DateFilterPreset; label: string }[] = [
  { value: 'all', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: 'last-7-days', label: 'Last 7 Days' },
  { value: 'last-30-days', label: 'Last 30 Days' },
  { value: 'this-month', label: 'This Month' },
  { value: 'custom', label: 'Custom Range' },
]

const AMOUNT_PRESETS: { value: AmountFilterPreset; label: string }[] = [
  { value: 'all', label: 'Any Amount' },
  { value: 'below-100', label: 'Below ₹100' },
  { value: '100-200', label: '₹100–₹200' },
  { value: '200-500', label: '₹200–₹500' },
  { value: 'above-500', label: 'Above ₹500' },
  { value: 'custom', label: 'Custom Range' },
]

export function TransactionFilters({
  filters,
  onUpdateFilter,
  onResetAll,
  onExportCsv,
  exportFeedback,
  filteredCount,
}: TransactionFiltersProps) {
  return (
    <section
      aria-label="Transaction search and filters"
      className="space-y-4 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filters.searchQuery}
            onChange={(e) => onUpdateFilter('searchQuery', e.target.value)}
            placeholder="Search by title, restaurant, merchant, category, or description..."
            aria-label="Search transactions"
            className="h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg pr-9 pl-10 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none"
          />
          {filters.searchQuery.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => onUpdateFilter('searchQuery', '')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-brand-charcoal/60 hover:bg-brand-charcoal/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal hover:border-brand-charcoal/30"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Filters
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={filteredCount === 0}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-orange px-4 text-xs font-bold text-brand-white shadow-xs hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV ({filteredCount})
          </button>
        </div>
      </div>

      {exportFeedback ? (
        <p
          role="status"
          className="rounded-xl bg-brand-success/10 px-3.5 py-2 text-xs font-semibold text-brand-success"
        >
          {exportFeedback}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="history-date-preset"
            className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
          >
            Date Range
          </label>
          <select
            id="history-date-preset"
            value={filters.datePreset}
            onChange={(e) =>
              onUpdateFilter('datePreset', e.target.value as DateFilterPreset)
            }
            className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            {DATE_PRESETS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="history-category-filter"
            className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
          >
            Category
          </label>
          <select
            id="history-category-filter"
            value={filters.category}
            onChange={(e) =>
              onUpdateFilter(
                'category',
                e.target.value as ExpenseCategory | 'All',
              )
            }
            className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            <option value="All">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="history-amount-preset"
            className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
          >
            Amount Range
          </label>
          <select
            id="history-amount-preset"
            value={filters.amountPreset}
            onChange={(e) =>
              onUpdateFilter(
                'amountPreset',
                e.target.value as AmountFilterPreset,
              )
            }
            className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            {AMOUNT_PRESETS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="history-payment-filter"
            className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
          >
            Payment Method
          </label>
          <select
            id="history-payment-filter"
            value={filters.paymentMethod}
            onChange={(e) =>
              onUpdateFilter(
                'paymentMethod',
                e.target.value as PaymentMethod | 'All',
              )
            }
            className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            <option value="All">All Methods</option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filters.datePreset === 'custom' || filters.amountPreset === 'custom' ? (
        <div className="grid grid-cols-1 gap-3 border-t border-brand-charcoal/10 pt-3 sm:grid-cols-2">
          {filters.datePreset === 'custom' ? (
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-brand-charcoal/70">
                From
                <input
                  type="date"
                  value={filters.customStartDate}
                  onChange={(e) =>
                    onUpdateFilter('customStartDate', e.target.value)
                  }
                  className="ml-2 h-8 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-brand-charcoal/70">
                To
                <input
                  type="date"
                  value={filters.customEndDate}
                  onChange={(e) =>
                    onUpdateFilter('customEndDate', e.target.value)
                  }
                  className="ml-2 h-8 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
            </div>
          ) : null}

          {filters.amountPreset === 'custom' ? (
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-brand-charcoal/70">
                Min ₹
                <input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={filters.customMinAmount}
                  onChange={(e) =>
                    onUpdateFilter('customMinAmount', e.target.value)
                  }
                  className="ml-2 h-8 w-24 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-brand-charcoal/70">
                Max ₹
                <input
                  type="number"
                  min={0}
                  placeholder="1000"
                  value={filters.customMaxAmount}
                  onChange={(e) =>
                    onUpdateFilter('customMaxAmount', e.target.value)
                  }
                  className="ml-2 h-8 w-24 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-charcoal/10 pt-3">
        <span className="text-xs font-medium text-brand-charcoal/65">
          Showing {filteredCount}{' '}
          {filteredCount === 1 ? 'transaction' : 'transactions'}
        </span>

        <div className="flex items-center gap-2">
          <label
            htmlFor="history-sort-by"
            className="text-xs font-medium text-brand-charcoal/70"
          >
            Sort by
          </label>
          <select
            id="history-sort-by"
            value={filters.sortBy}
            onChange={(e) =>
              onUpdateFilter('sortBy', e.target.value as ExpenseSortBy)
            }
            className="h-8 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2.5 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
      </div>
    </section>
  )
}
