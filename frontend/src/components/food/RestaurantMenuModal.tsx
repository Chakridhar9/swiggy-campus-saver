import { AlertTriangle, Check, Loader2, Plus, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getRestaurantMenuApi } from '../../services/modules/foodService'
import type { ApiError } from '../../types/api'
import { toAmount } from '../../types/financeApi'
import type {
  ComparedMealItem,
  MenuCategorySummaryApi,
  RestaurantMenuResponseApi,
  RestaurantSummaryApi,
} from '../../types/foodApi'

interface RestaurantMenuModalProps {
  restaurant: RestaurantSummaryApi | null
  locationParams: {
    latitude?: number
    longitude?: number
    address_id?: string
  }
  isCompared: (id: string) => boolean
  onToggleCompare: (item: ComparedMealItem) => void
  onClose: () => void
}

export function RestaurantMenuModal({
  restaurant,
  locationParams,
  isCompared,
  onToggleCompare,
  onClose,
}: RestaurantMenuModalProps) {
  const [menu, setMenu] = useState<RestaurantMenuResponseApi | null>(null)
  const [categories, setCategories] = useState<MenuCategorySummaryApi[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!restaurant) return
    const controller = new AbortController()
    let active = true

    async function loadInitialMenu() {
      if (!restaurant) return
      setIsLoading(true)
      setError(null)
      try {
        const res = await getRestaurantMenuApi(
          restaurant.restaurant_id,
          locationParams,
          controller.signal,
        )
        if (!active) return
        setMenu(res)
        setCategories(res.categories)
        setError(null)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        const apiErr = err as ApiError
        setError(apiErr.message || 'Unable to load restaurant menu.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadInitialMenu()

    return () => {
      active = false
      controller.abort()
    }
  }, [restaurant, locationParams])

  useEffect(() => {
    if (!restaurant) return
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [restaurant, onClose])

  if (!restaurant) return null

  async function handleLoadMore() {
    if (!restaurant || !menu?.has_more || menu.next_offset === null) return
    setIsLoadingMore(true)
    try {
      const next = await getRestaurantMenuApi(restaurant.restaurant_id, {
        ...locationParams,
        next_offset: String(menu.next_offset),
      })
      setMenu(next)
      setCategories((prev) => [...prev, ...next.categories])
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Unable to load more menu categories.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const effectiveAvailability =
    menu?.availability_status ?? restaurant.availability_status
  const isOpen = effectiveAvailability.toUpperCase() === 'OPEN'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restaurant-menu-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-brand-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-brand-charcoal/10 p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={[
                  'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                  isOpen
                    ? 'bg-brand-success/12 text-brand-success'
                    : 'bg-red-500/12 text-red-700',
                ].join(' ')}
              >
                {effectiveAvailability}
              </span>
              {menu ? (
                <span className="rounded-full bg-brand-charcoal/8 px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal/75">
                  {menu.is_demo ? 'Demo Menu' : 'Swiggy Food MCP'}
                </span>
              ) : null}
            </div>
            <h2
              id="restaurant-menu-title"
              className="mt-1.5 text-lg font-bold text-brand-charcoal sm:text-xl"
            >
              {menu?.restaurant_name ?? restaurant.name}
            </h2>
            <p className="text-xs text-brand-charcoal/65">
              {restaurant.cuisines.join(', ')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close restaurant menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-bg text-brand-charcoal/75 hover:bg-brand-charcoal/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {!isOpen ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-brand-warning/40 bg-brand-warning/12 px-4 py-3 text-xs font-semibold text-brand-charcoal"
            >
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-brand-warning"
                aria-hidden="true"
              />
              <span>
                This restaurant is currently {effectiveAvailability}. Items shown
                below are for browsing only and cannot be ordered right now.
              </span>
            </div>
          ) : null}

          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2
                className="h-5 w-5 animate-spin text-brand-orange"
                aria-hidden="true"
              />
              <span className="ml-2 text-xs font-semibold text-brand-charcoal/70">
                Loading menu...
              </span>
            </div>
          ) : error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
            >
              {error}
            </p>
          ) : categories.length === 0 ? (
            <p className="py-8 text-center text-xs font-medium text-brand-charcoal/65">
              No menu categories available for this restaurant.
            </p>
          ) : (
            categories.map((cat) => (
              <section key={cat.category_id ?? cat.name} className="space-y-2.5">
                <h3 className="text-sm font-bold text-brand-charcoal">
                  {cat.name}
                </h3>
                <div className="divide-y divide-brand-charcoal/10 rounded-xl border border-brand-charcoal/10 bg-brand-bg">
                  {cat.items.map((item) => {
                    const compared = isCompared(item.dish_id)
                    const priceNum =
                      item.price !== null ? toAmount(item.price) : null
                    return (
                      <div
                        key={item.dish_id}
                        className="flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-brand-charcoal">
                              {item.name}
                            </span>
                            {item.is_veg !== null ? (
                              <span className="rounded bg-brand-white px-2 py-0.5 text-[10px] font-semibold text-brand-charcoal/75">
                                {item.is_veg ? 'Veg' : 'Non-Veg'}
                              </span>
                            ) : null}
                            {!item.in_stock ? (
                              <span className="rounded bg-red-500/12 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                                Out of Stock
                              </span>
                            ) : null}
                          </div>

                          {item.description ? (
                            <p className="text-xs text-brand-charcoal/65">
                              {item.description}
                            </p>
                          ) : null}

                          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-brand-charcoal/75">
                            <span className="text-brand-orange">
                              {priceNum !== null
                                ? `₹${priceNum}`
                                : 'Price unavailable'}
                            </span>
                            {item.rating !== null ? (
                              <span className="inline-flex items-center gap-1">
                                <Star
                                  className="h-3 w-3 fill-brand-warning text-brand-warning"
                                  aria-hidden="true"
                                />
                                {item.rating.toFixed(1)}
                              </span>
                            ) : null}
                            {item.variants.length > 0 ? (
                              <span className="text-[11px] font-normal text-brand-charcoal/60">
                                {item.variants.length} variant(s)
                              </span>
                            ) : null}
                            {item.addons.length > 0 ? (
                              <span className="text-[11px] font-normal text-brand-charcoal/60">
                                {item.addons.length} add-on(s)
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onToggleCompare({
                              id: item.dish_id,
                              name: item.name,
                              restaurantId: restaurant.restaurant_id,
                              restaurantName:
                                menu?.restaurant_name ?? restaurant.name,
                              cuisines: restaurant.cuisines,
                              dietaryLabel:
                                item.is_veg === null
                                  ? 'Unspecified'
                                  : item.is_veg
                                    ? 'Veg'
                                    : 'Non-Veg',
                              price: priceNum,
                              costForTwo:
                                restaurant.cost_for_two !== null
                                  ? toAmount(restaurant.cost_for_two)
                                  : null,
                              currency: item.currency,
                              rating: item.rating ?? restaurant.rating,
                              deliveryTime: restaurant.delivery_time,
                              distance: restaurant.distance,
                              availabilityStatus: effectiveAvailability,
                              source: menu?.source ?? 'demo',
                              isDemo: menu?.is_demo ?? true,
                            })
                          }
                          className={[
                            'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                            compared
                              ? 'bg-brand-charcoal text-brand-white'
                              : 'bg-brand-orange/12 text-brand-orange hover:bg-brand-orange hover:text-brand-white',
                          ].join(' ')}
                        >
                          {compared ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Compare
                            </>
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          )}

          {menu?.has_more ? (
            <div className="pt-2 text-center">
              <button
                type="button"
                disabled={isLoadingMore}
                onClick={handleLoadMore}
                className="rounded-xl border border-brand-charcoal/15 bg-brand-bg px-4 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-orange"
              >
                {isLoadingMore ? 'Loading more...' : 'Load More Categories'}
              </button>
            </div>
          ) : null}
        </div>

        <div className="border-t border-brand-charcoal/10 bg-brand-bg px-5 py-3 text-[11px] text-brand-charcoal/65">
          {menu?.price_disclaimer ??
            'Displayed menu prices exclude delivery fees, taxes, and checkout charges.'}
        </div>
      </div>
    </div>
  )
}
