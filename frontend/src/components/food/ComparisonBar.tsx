import { ArrowRight, Scale, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import type { ComparedMealItem } from '../../types/foodApi'

interface ComparisonBarProps {
  selectedItems: ComparedMealItem[]
  onRemoveItem: (id: string) => void
  onClearAll: () => void
}

export function ComparisonBar({
  selectedItems,
  onRemoveItem,
  onClearAll,
}: ComparisonBarProps) {
  const navigate = useNavigate()

  if (selectedItems.length === 0) return null

  return (
    <div
      role="region"
      aria-label="Food comparison selection bar"
      className="sticky bottom-4 z-30 rounded-2xl border border-brand-orange/30 bg-brand-charcoal p-4 text-brand-white shadow-xl"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-orange px-2.5 py-1 text-xs font-bold text-brand-white">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedItems.length} Selected
          </span>

          <div className="flex flex-wrap gap-2">
            {selectedItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-white/10 px-2.5 py-1 text-xs font-medium text-brand-white"
              >
                <span>
                  {item.name} (
                  {item.price !== null ? `₹${item.price}` : 'Price N/A'})
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Remove ${item.name} from comparison`}
                  className="rounded p-0.5 text-brand-white/70 hover:bg-brand-white/15 hover:text-brand-white"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-auto">
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-white/20 px-3 py-2 text-xs font-semibold text-brand-white/85 hover:bg-brand-white/10"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTES.COMPARE)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-orange px-4 py-2 text-xs font-bold text-brand-white hover:opacity-95"
          >
            <span>Compare Now</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
