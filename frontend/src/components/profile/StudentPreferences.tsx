import { Check, Loader2, UtensilsCrossed } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { EXPENSE_CATEGORIES } from '../../constants/budgetDemoData'
import {
  CUISINE_OPTIONS,
  DIETARY_OPTIONS,
} from '../../constants/foodDiscoveryData'
import type { ApiError } from '../../types/api'
import type { ExpenseCategory } from '../../types/budget'
import type { CuisineType, DietaryPreference } from '../../types/food'
import type { StudentFoodPreferences } from '../../types/profile'

interface StudentPreferencesProps {
  preferences: StudentFoodPreferences
  onSave: (nextPrefs: StudentFoodPreferences) => Promise<void> | void
  title?: string
}

export function StudentPreferences({
  preferences,
  onSave,
  title = 'Student Food Preferences',
}: StudentPreferencesProps) {
  const [preferredCategory, setPreferredCategory] = useState<ExpenseCategory>(
    preferences.preferredCategory,
  )
  const [dietary, setDietary] = useState<DietaryPreference>(preferences.dietary)
  const [favouriteCuisines, setFavouriteCuisines] = useState<CuisineType[]>(
    preferences.favouriteCuisines,
  )
  const [maxPrice, setMaxPrice] = useState(
    String(preferences.preferredMaxPrice),
  )
  const [maxDelivery, setMaxDelivery] = useState(
    String(preferences.preferredMaxDeliveryMinutes),
  )
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedFeedback, setSavedFeedback] = useState(false)

  function toggleCuisine(cuisine: CuisineType) {
    setFavouriteCuisines((prev) =>
      prev.includes(cuisine)
        ? prev.filter((c) => c !== cuisine)
        : [...prev, cuisine],
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsedPrice = Number(maxPrice)
    const parsedDelivery = Number(maxDelivery)

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Preferred max price must be greater than ₹0.')
      return
    }
    if (
      !Number.isFinite(parsedDelivery) ||
      parsedDelivery < 5 ||
      parsedDelivery > 180
    ) {
      setError('Preferred delivery time must be between 5 and 180 minutes.')
      return
    }

    setError(null)
    setIsSaving(true)

    try {
      await onSave({
        preferredCategory,
        dietary,
        favouriteCuisines,
        preferredMaxPrice: Math.round(parsedPrice),
        preferredMaxDeliveryMinutes: Math.round(parsedDelivery),
      })
      setSavedFeedback(true)
      setTimeout(() => setSavedFeedback(false), 2000)
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to save food preferences.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center gap-2 border-b border-brand-charcoal/10 pb-3">
        <UtensilsCrossed
          className="h-4 w-4 text-brand-orange"
          aria-hidden="true"
        />
        <div>
          <h2 className="text-base font-bold text-brand-charcoal sm:text-lg">
            {title}
          </h2>
          <p className="text-xs text-brand-charcoal/65">
            Saved to PostgreSQL &amp; synced with Smart Food Discovery and AI
            Savings Assistant
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="pref-category"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Preferred Meal Category
            </label>
            <select
              id="pref-category"
              value={preferredCategory}
              onChange={(e) =>
                setPreferredCategory(e.target.value as ExpenseCategory)
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="pref-max-price"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Preferred Max Meal Price (₹)
            </label>
            <input
              id="pref-max-price"
              type="number"
              min={1}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="pref-max-delivery"
              className="block text-xs font-semibold text-brand-charcoal/75"
            >
              Max Delivery Time (mins)
            </label>
            <input
              id="pref-max-delivery"
              type="number"
              min={5}
              max={180}
              value={maxDelivery}
              onChange={(e) => setMaxDelivery(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-sm font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-brand-charcoal/75">
            Dietary Preference
          </p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((option) => {
              const isActive = dietary === option
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setDietary(option)}
                  aria-pressed={isActive}
                  className={[
                    'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-charcoal text-brand-white'
                      : 'border border-brand-charcoal/12 bg-brand-bg text-brand-charcoal/80 hover:border-brand-charcoal/30',
                  ].join(' ')}
                >
                  {option}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-brand-charcoal/75">
            Favourite Cuisines
          </p>
          <div className="flex flex-wrap gap-2">
            {CUISINE_OPTIONS.map((cuisine) => {
              const isSelected = favouriteCuisines.includes(cuisine)
              return (
                <button
                  key={cuisine}
                  type="button"
                  onClick={() => toggleCuisine(cuisine)}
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

        {error ? (
          <p role="alert" className="text-xs font-semibold text-red-600">
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-brand-charcoal/10 pt-4">
          {savedFeedback ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-success">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Preferences saved
            </span>
          ) : null}
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95 disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </button>
        </div>
      </form>
    </section>
  )
}
