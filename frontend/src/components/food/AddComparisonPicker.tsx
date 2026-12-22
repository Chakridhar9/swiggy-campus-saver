import { Plus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { DEMO_FOOD_ITEMS } from '../../constants/foodDiscoveryData'

interface AddComparisonPickerProps {
  comparedIds: string[]
  onAddId: (id: string) => void
  onReplaceAll: (ids: string[]) => void
}

export function AddComparisonPicker({
  comparedIds,
  onAddId,
  onReplaceAll,
}: AddComparisonPickerProps) {
  const availableItems = DEMO_FOOD_ITEMS.filter(
    (item) => !comparedIds.includes(item.id),
  )
  const [selectedId, setSelectedId] = useState(availableItems[0]?.id ?? '')

  const effectiveSelectedId = availableItems.some((i) => i.id === selectedId)
    ? selectedId
    : (availableItems[0]?.id ?? '')

  function handleLoadSampleSet() {
    onReplaceAll([
      'veg-rice-bowl',
      'chicken-rice-bowl',
      'hyderabadi-chicken-biryani',
    ])
  }

  return (
    <section
      aria-label="Add or replace comparison items"
      className="flex flex-col gap-3 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div>
        <h2 className="text-sm font-bold text-brand-charcoal">
          Manage Comparison Selection
        </h2>
        <p className="text-xs text-brand-charcoal/65">
          Add another demonstration dish or load a sample 3-meal comparison
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {availableItems.length > 0 ? (
          <>
            <label htmlFor="add-compare-select" className="sr-only">
              Select a dish to add
            </label>
            <select
              id="add-compare-select"
              value={effectiveSelectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-9 max-w-xs rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              {availableItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — ₹{item.price}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (effectiveSelectedId) onAddId(effectiveSelectedId)
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-orange px-3.5 text-xs font-semibold text-brand-white hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Dish
            </button>
          </>
        ) : null}

        <button
          type="button"
          onClick={handleLoadSampleSet}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3.5 text-xs font-semibold text-brand-charcoal hover:border-brand-charcoal/30"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Load Sample Trio
        </button>
      </div>
    </section>
  )
}
