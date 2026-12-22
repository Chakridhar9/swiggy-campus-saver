import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Trash2,
  Star,
  Clock,
  MapPin,
  Scale,
  CheckCircle2,
  AlertCircle,
  Info,
  Database,
} from 'lucide-react'
import { ROUTES } from '../../constants/routes'
import { useComparison } from '../../contexts/ComparisonContext'
import { useFinance } from '../../contexts/FinanceContext'
import { toAmount } from '../../types/financeApi'
import type { ComparedMealItem } from '../../types/foodApi'

function formatCurrency(value: number | null, currency = 'INR'): string {
  if (value === null || Number.isNaN(value)) return 'Unavailable'
  if (currency === 'INR') return `₹${value.toLocaleString('en-IN')}`
  return `${currency} ${value.toLocaleString('en-IN')}`
}

function formatDeliveryTime(value: string | number | null): string {
  if (value === null || value === '') return 'Unavailable'
  if (typeof value === 'number') return `${value} mins`
  return value
}

function formatDistance(value: string | number | null): string {
  if (value === null || value === '') return 'Unavailable'
  if (typeof value === 'number') return `${value.toFixed(1)} km`
  return value
}

function getAvailabilityBadge(status: string) {
  const upper = status.toUpperCase()
  if (upper === 'OPEN' || upper === 'AVAILABLE') {
    return {
      label: upper === 'OPEN' ? 'Open' : 'Available',
      className:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    }
  }
  if (upper === 'CLOSED' || upper === 'OUT_OF_STOCK' || upper === 'UNAVAILABLE') {
    return {
      label: upper === 'CLOSED' ? 'Closed' : upper === 'OUT_OF_STOCK' ? 'Out of Stock' : 'Unavailable',
      className:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    }
  }
  return {
    label: status || 'Unknown',
    className:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  }
}

function getBudgetCompatibility(price: number | null, remainingBudget: number | null) {
  if (price === null) {
    return {
      label: 'Price unavailable',
      tone: 'text-slate-500 dark:text-slate-400',
      badgeClass:
        'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    }
  }
  if (remainingBudget === null) {
    return {
      label: 'No active budget set',
      tone: 'text-slate-500 dark:text-slate-400',
      badgeClass:
        'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    }
  }
  if (price <= remainingBudget * 0.5) {
    return {
      label: 'Well within budget',
      tone: 'text-[#16A34A] dark:text-emerald-400',
      badgeClass:
        'bg-emerald-50 text-[#16A34A] border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    }
  }
  if (price <= remainingBudget) {
    return {
      label: 'Fits remaining budget',
      tone: 'text-amber-700 dark:text-amber-300',
      badgeClass:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    }
  }
  return {
    label: `Exceeds budget by ₹${Math.round(price - remainingBudget)}`,
    tone: 'text-rose-600 dark:text-rose-400',
    badgeClass:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
  }
}

export function ComparePage() {
  const { comparedItems, removeCompareId, clearComparison } = useComparison()
  const { budgetStatus } = useFinance()

  const remainingBudget = budgetStatus?.budget
    ? toAmount(budgetStatus.budget.remaining_budget)
    : null

  const lowestPricedItem = comparedItems.reduce<ComparedMealItem | null>((best, item) => {
    if (item.price === null) return best
    if (best === null || best.price === null || item.price < best.price) return item
    return best
  }, null)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={ROUTES.DISCOVER}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FC8019] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Food Discovery
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-[#282C3F] dark:text-slate-100 sm:text-3xl">
            Compare Food Options
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Compare dishes and restaurants side by side using actual returned prices and availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#282C3F] shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <Scale className="h-4 w-4 text-[#FC8019]" />
            {comparedItems.length} Selected
          </span>

          {comparedItems.length > 0 && (
            <button
              type="button"
              onClick={clearComparison}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-800/60 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-4 w-4" />
              Clear Comparison
            </button>
          )}
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-xs dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FC8019]" />
        <p>
          Dish prices and restaurant cost-for-two estimates are shown separately and are never mixed.
          Taxes, packaging, and delivery charges are not calculated here because checkout totals are not fetched during read-only discovery.
        </p>
      </div>

      {/* Empty State */}
      {comparedItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-800/60">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#FC8019] dark:bg-orange-950/40">
            <Scale className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-[#282C3F] dark:text-slate-100">
            No items selected for comparison
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            Select dishes or restaurants from Food Discovery to compare their actual returned prices,
            availability, ratings, and budget fit.
          </p>
          <Link
            to={ROUTES.DISCOVER}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#FC8019] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#e57212]"
          >
            Browse Food Discovery
          </Link>
        </div>
      ) : (
        <>
          {/* Responsive Comparison Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {comparedItems.map((item) => {
              const availability = getAvailabilityBadge(item.availabilityStatus)
              const budgetFit = getBudgetCompatibility(item.price, remainingBudget)
              const isLowestPrice =
                lowestPricedItem !== null &&
                lowestPricedItem.id === item.id &&
                comparedItems.filter((i) => i.price !== null).length > 1

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${availability.className}`}
                        >
                          {availability.label}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                          <Database className="h-3 w-3" />
                          {item.isDemo || item.source === 'demo' ? 'Demo' : 'Swiggy MCP'}
                        </span>
                        {isLowestPrice && (
                          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#16A34A] dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                            Lowest Returned Price
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCompareId(item.id)}
                        aria-label={`Remove ${item.name} from comparison`}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <h2 className="mt-3 font-display text-lg font-bold text-[#282C3F] dark:text-slate-100">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                      {item.restaurantName}
                    </p>

                    {item.cuisines.length > 0 && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {item.cuisines.join(' • ')}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FAFAF8] p-3 dark:bg-slate-900/60">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Dish Price
                        </p>
                        <p className="mt-0.5 font-display text-base font-bold text-[#282C3F] dark:text-slate-100">
                          {formatCurrency(item.price, item.currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Cost for Two
                        </p>
                        <p className="mt-0.5 font-display text-base font-semibold text-slate-700 dark:text-slate-200">
                          {formatCurrency(item.costForTwo, item.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        {item.rating !== null ? item.rating.toFixed(1) : 'Unavailable'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatDeliveryTime(item.deliveryTime)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {formatDistance(item.distance)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-700">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Budget Fit
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${budgetFit.badgeClass}`}
                      >
                        {item.price !== null && remainingBudget !== null && item.price <= remainingBudget ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        {budgetFit.label}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Desktop Side-by-Side Comparison Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800 lg:block">
            <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-700">
              <h2 className="font-display text-lg font-bold text-[#282C3F] dark:text-slate-100">
                Side-by-Side Comparison
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAF8] text-xs uppercase text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Attribute</th>
                    {comparedItems.map((item) => (
                      <th key={item.id} className="px-5 py-3.5 font-semibold text-[#282C3F] dark:text-slate-100">
                        {item.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Restaurant</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-[#282C3F] dark:text-slate-100">
                        {item.restaurantName}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Dish Price</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 font-semibold text-[#282C3F] dark:text-slate-100">
                        {formatCurrency(item.price, item.currency)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">
                      Restaurant Cost for Two
                    </td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {formatCurrency(item.costForTwo, item.currency)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Availability</td>
                    {comparedItems.map((item) => {
                      const badge = getAvailabilityBadge(item.availabilityStatus)
                      return (
                        <td key={item.id} className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                      )
                    })}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Rating</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {item.rating !== null ? `${item.rating.toFixed(1)} / 5` : 'Unavailable'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Delivery Time</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {formatDeliveryTime(item.deliveryTime)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Distance</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {formatDistance(item.distance)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Cuisines</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {item.cuisines.length > 0 ? item.cuisines.join(', ') : 'Unavailable'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Dietary Label</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {item.dietaryLabel || 'Not specified'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Budget Fit</td>
                    {comparedItems.map((item) => {
                      const fit = getBudgetCompatibility(item.price, remainingBudget)
                      return (
                        <td key={item.id} className={`px-5 py-3 font-medium ${fit.tone}`}>
                          {fit.label}
                        </td>
                      )
                    })}
                  </tr>
                  <tr>
                    <td className="px-5 py-3 font-medium text-slate-600 dark:text-slate-300">Data Source</td>
                    {comparedItems.map((item) => (
                      <td key={item.id} className="px-5 py-3 text-slate-700 dark:text-slate-300">
                        {item.isDemo || item.source === 'demo' ? 'Demo' : 'Swiggy Food MCP'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
