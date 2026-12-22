import { Plus, Search, X } from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../../constants/budgetDemoData'
import type { ExpenseCategory, ExpenseSortBy } from '../../types/budget'

interface ExpenseFiltersProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  selectedCategory: ExpenseCategory | 'All'
  onCategoryChange: (category: ExpenseCategory | 'All') => void
  sortBy: ExpenseSortBy
  onSortChange: (sort: ExpenseSortBy) => void
  onOpenAddModal: () => void
  resultCount: number
}

export function ExpenseFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onOpenAddModal,
  resultCount,
}: ExpenseFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            Recorded Expenses
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Showing {resultCount}{' '}
            {resultCount === 1 ? 'expense' : 'expenses'} (persisted in
            localStorage)
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2.5 text-xs font-bold text-brand-white shadow-xs hover:opacity-95"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Expense
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, merchant, or description..."
            aria-label="Search expenses"
            className="h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg pr-9 pl-10 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none"
          />
          {searchQuery.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear expense search"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-brand-charcoal/60 hover:bg-brand-charcoal/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="expense-sort-select"
            className="text-xs font-medium text-brand-charcoal/70"
          >
            Sort by
          </label>
          <select
            id="expense-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as ExpenseSortBy)}
            className="h-10 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', ...EXPENSE_CATEGORIES] as const).map((cat) => {
          const isActive = selectedCategory === cat
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              aria-pressed={isActive}
              className={[
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                isActive
                  ? 'bg-brand-charcoal text-brand-white'
                  : 'bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10',
              ].join(' ')}
            >
              {cat}
            </button>
          )
        })}
      </div>
    </div>
  )
}
