import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import {
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
  SORT_OPTIONS,
} from '../../constants/foodDiscoveryData'
import type {
  BudgetPreset,
  CuisineType,
  DietaryPreference,
  SortOption,
} from '../../types/food'

interface FoodFiltersProps {
  budgetPreset: BudgetPreset
  onBudgetPresetChange: (preset: BudgetPreset) => void
  customMinPrice: number
  customMaxPrice: number
  onCustomMinPriceChange: (value: number) => void
  onCustomMaxPriceChange: (value: number) => void
  dietary: DietaryPreference
  onDietaryChange: (dietary: DietaryPreference) => void
  selectedCuisines: CuisineType[]
  onToggleCuisine: (cuisine: CuisineType) => void
  sortBy: SortOption
  onSortChange: (sort: SortOption) => void
  onResetAll: () => void
  resultCount: number
}

const BUDGET_PRESETS: { value: BudgetPreset; label: string }[] = [
  { value: 'all', label: 'Any Price' },
  { value: '100', label: 'Under ₹100' },
  { value: '150', label: 'Under ₹150' },
  { value: '200', label: 'Under ₹200' },
  { value: '300', label: 'Under ₹300' },
  { value: 'custom', label: 'Custom Range' },
]

export function FoodFilters({
  budgetPreset,
  onBudgetPresetChange,
  customMinPrice,
  customMaxPrice,
  onCustomMinPriceChange,
  onCustomMaxPriceChange,
  dietary,
  onDietaryChange,
  selectedCuisines,
  onToggleCuisine,
  sortBy,
  onSortChange,
  onResetAll,
  resultCount,
}: FoodFiltersProps) {
  const hasActiveFilters =
    budgetPreset !== 'all' || dietary !== 'All' || selectedCuisines.length > 0

  return (
    <section
      aria-label="Food filters and sorting"
      className="space-y-4 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-charcoal/10 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-brand-orange"
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-brand-charcoal">
            Filters &amp; Sorting
          </h2>
          <span className="rounded-full bg-brand-bg px-2.5 py-0.5 text-xs font-semibold text-brand-charcoal/70">
            {resultCount} {resultCount === 1 ? 'dish' : 'dishes'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-orange hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset filters
            </button>
          ) : null}

          <div className="flex items-center gap-2">
            <label
              htmlFor="food-sort-select"
              className="text-xs font-medium text-brand-charcoal/70"
            >
              Sort by
            </label>
            <select
              id="food-sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="h-9 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
            Budget Filter
          </p>
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS.map((preset) => {
              const isActive = budgetPreset === preset.value
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onBudgetPresetChange(preset.value)}
                  aria-pressed={isActive}
                  className={[
                    'rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-orange text-brand-white'
                      : 'border border-brand-charcoal/12 bg-brand-bg text-brand-charcoal/80 hover:border-brand-orange/40',
                  ].join(' ')}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          {budgetPreset === 'custom' ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-brand-charcoal/75">
                Min ₹
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={customMinPrice}
                  onChange={(e) =>
                    onCustomMinPriceChange(Math.max(0, Number(e.target.value)))
                  }
                  className="h-8 w-20 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
              <span className="text-xs text-brand-charcoal/50">to</span>
              <label className="flex items-center gap-1.5 text-xs font-medium text-brand-charcoal/75">
                Max ₹
                <input
                  type="number"
                  min={0}
                  max={2000}
                  value={customMaxPrice}
                  onChange={(e) =>
                    onCustomMaxPriceChange(Math.max(0, Number(e.target.value)))
                  }
                  className="h-8 w-20 rounded-lg border border-brand-charcoal/15 bg-brand-bg px-2 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
                />
              </label>
            </div>
          ) : null}
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
            Food Preferences
          </p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((option) => {
              const isActive = dietary === option
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onDietaryChange(option)}
                  aria-pressed={isActive}
                  className={[
                    'rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-charcoal text-brand-white'
                      : 'border border-brand-charcoal/12 bg-brand-bg text-brand-charcoal/80 hover:border-brand-charcoal/35',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-brand-charcoal/65 uppercase">
          Cuisines
        </p>
        <div className="flex flex-wrap gap-2">
          {CUISINE_OPTIONS.map((cuisine) => {
            const isSelected = selectedCuisines.includes(cuisine)
            return (
              <button
                key={cuisine}
                type="button"
                onClick={() => onToggleCuisine(cuisine)}
                aria-pressed={isSelected}
                className={[
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                  isSelected
                    ? 'bg-brand-orange/15 text-brand-orange ring-1 ring-brand-orange'
                    : 'bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/8',
                ].join(' ')}
              >
                {cuisine}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
