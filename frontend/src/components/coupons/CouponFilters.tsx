import { Search, X } from 'lucide-react'
import {
  COUPON_CATEGORIES,
  COUPON_SORT_OPTIONS,
} from '../../constants/couponDemoData'
import type { CouponCategory, CouponSortOption } from '../../types/coupon'

interface CouponFiltersProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedCategory: CouponCategory
  onCategoryChange: (category: CouponCategory) => void
  sortBy: CouponSortOption
  onSortChange: (sort: CouponSortOption) => void
  eligibleOnly: boolean
  onEligibleOnlyChange: (value: boolean) => void
  resultCount: number
}

export function CouponFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  eligibleOnly,
  onEligibleOnlyChange,
  resultCount,
}: CouponFiltersProps) {
  return (
    <section
      aria-label="Coupon search and filters"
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
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by coupon name, code, or restaurant..."
            aria-label="Search coupons"
            className="h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg pr-10 pl-10 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-orange focus:bg-brand-white focus:outline-none"
          />
          {searchQuery.trim().length > 0 ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear coupon search"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-brand-charcoal/60 hover:bg-brand-charcoal/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-brand-charcoal/80">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(e) => onEligibleOnlyChange(e.target.checked)}
              className="h-4 w-4 rounded accent-brand-orange"
            />
            Eligible only
          </label>

          <div className="flex items-center gap-2">
            <label
              htmlFor="coupon-sort-select"
              className="text-xs font-medium text-brand-charcoal/70"
            >
              Sort
            </label>
            <select
              id="coupon-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as CouponSortOption)}
              className="h-9 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              {COUPON_SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <span className="rounded-full bg-brand-bg px-2.5 py-1 text-xs font-semibold text-brand-charcoal/70">
            {resultCount} {resultCount === 1 ? 'offer' : 'offers'}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {COUPON_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={isActive}
              className={[
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                isActive
                  ? 'bg-brand-orange text-brand-white'
                  : 'bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/8',
              ].join(' ')}
            >
              {category}
            </button>
          )
        })}
      </div>
    </section>
  )
}
