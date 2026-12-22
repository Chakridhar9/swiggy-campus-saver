import {
  Check,
  Clock,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Star,
  Store,
  UtensilsCrossed,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BudgetIndicator } from '../../components/food/BudgetIndicator'
import { ComparisonBar } from '../../components/food/ComparisonBar'
import { FoodSearchBar } from '../../components/food/FoodSearchBar'
import { RestaurantMenuModal } from '../../components/food/RestaurantMenuModal'
import { CUISINE_OPTIONS } from '../../constants/foodDiscoveryData'
import { useAuth } from '../../contexts/AuthContext'
import { useComparison } from '../../contexts/ComparisonContext'
import { useFinance } from '../../contexts/FinanceContext'
import {
  getFoodRecommendationsApi,
  searchDishesApi,
  searchRestaurantsApi,
  type LocationQueryParams,
} from '../../services/modules/foodService'
import type { ApiError } from '../../types/api'
import { toAmount } from '../../types/financeApi'
import type {
  AffordabilityRecommendationItemApi,
  ComparedMealItem,
  DishSearchItemApi,
  FoodSourceMode,
  RestaurantSummaryApi,
} from '../../types/foodApi'

type DiscoveryTab = 'recommendations' | 'restaurants' | 'dishes'

const DIETARY_FILTER_OPTIONS = [
  'No Preference',
  'Vegetarian',
  'Non-Vegetarian',
  'Vegan',
]

export function DiscoverPage() {
  const { preferences } = useAuth()
  const { budgetStatus } = useFinance()
  const { comparedItems, toggleCompareItem, removeCompareId, clearComparison, isCompared } =
    useComparison()

  const [activeTab, setActiveTab] = useState<DiscoveryTab>('recommendations')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  const [dietaryFilter, setDietaryFilter] = useState<string>(
    preferences?.dietary_preference ?? 'No Preference',
  )
  const [maxPriceFilter, setMaxPriceFilter] = useState<string>(
    preferences?.max_meal_price ? String(toAmount(preferences.max_meal_price)) : '',
  )
  const [cuisineFilter, setCuisineFilter] = useState<string>('')
  const [onlyOpenRestaurants, setOnlyOpenRestaurants] = useState(false)

  // Optional user-provided location (never invented)
  const [showLocationInputs, setShowLocationInputs] = useState(false)
  const [latInput, setLatInput] = useState('')
  const [lngInput, setLngInput] = useState('')
  const [addressIdInput, setAddressIdInput] = useState('')

  const [restaurants, setRestaurants] = useState<RestaurantSummaryApi[]>([])
  const [dishes, setDishes] = useState<DishSearchItemApi[]>([])
  const [recommendations, setRecommendations] = useState<
    AffordabilityRecommendationItemApi[]
  >([])
  const [sourceInfo, setSourceInfo] = useState<{
    source: FoodSourceMode
    isDemo: boolean
    notice?: string | null
  } | null>(null)

  const [nextOffset, setNextOffset] = useState<string | number | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshTick, setRefreshTick] = useState(0)

  const [activeMenuRestaurant, setActiveMenuRestaurant] =
    useState<RestaurantSummaryApi | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  const locationParams: LocationQueryParams | null = useMemo(() => {
    const trimmedAddr = addressIdInput.trim()
    const trimmedLat = latInput.trim()
    const trimmedLng = lngInput.trim()

    if (trimmedAddr) {
      return { address_id: trimmedAddr }
    }
    if (!trimmedLat && !trimmedLng) {
      return {}
    }
    if (!trimmedLat || !trimmedLng) {
      return null
    }
    const lat = Number(trimmedLat)
    const lng = Number(trimmedLng)
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return null
    }
    return { latitude: lat, longitude: lng }
  }, [addressIdInput, latInput, lngInput])

  const locationError =
    locationParams === null
      ? 'Enter both valid latitude (-90 to 90) and longitude (-180 to 180), or leave both blank.'
      : null

  useEffect(() => {
    if (locationParams === null) {
      return
    }

    const controller = new AbortController()
    let active = true

    async function loadDiscovery() {
      if (!locationParams) return
      setIsLoading(true)
      setError(null)

      try {
        if (activeTab === 'recommendations') {
          const parsedPrice = maxPriceFilter.trim()
            ? Number(maxPriceFilter)
            : undefined
          const res = await getFoodRecommendationsApi(
            {
              query: debouncedQuery || undefined,
              max_meal_price:
                parsedPrice && Number.isFinite(parsedPrice) && parsedPrice > 0
                  ? parsedPrice
                  : undefined,
              dietary_preference: dietaryFilter || undefined,
              cuisine: cuisineFilter || undefined,
              ...locationParams,
            },
            controller.signal,
          )
          if (!active) return
          setRecommendations(res.items)
          setSourceInfo({
            source: res.source,
            isDemo: res.is_demo,
            notice: res.message,
          })
          setHasMore(false)
          setNextOffset(null)
        } else if (activeTab === 'restaurants') {
          const res = await searchRestaurantsApi(
            {
              query: debouncedQuery,
              ...locationParams,
            },
            controller.signal,
          )
          if (!active) return
          setRestaurants(res.items)
          setSourceInfo({
            source: res.source,
            isDemo: res.is_demo,
            notice: res.notice,
          })
          setHasMore(res.has_more)
          setNextOffset(res.next_offset)
        } else {
          const res = await searchDishesApi(
            {
              query: debouncedQuery,
              ...locationParams,
            },
            controller.signal,
          )
          if (!active) return
          setDishes(res.items)
          setSourceInfo({
            source: res.source,
            isDemo: res.is_demo,
            notice: res.price_disclaimer,
          })
          setHasMore(res.has_more)
          setNextOffset(res.next_offset)
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return
        const apiErr = err as ApiError
        setError(apiErr.message || 'Unable to load food discovery results.')
        setRestaurants([])
        setDishes([])
        setRecommendations([])
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadDiscovery()
    return () => {
      active = false
      controller.abort()
    }
  }, [
    activeTab,
    debouncedQuery,
    dietaryFilter,
    maxPriceFilter,
    cuisineFilter,
    locationParams,
    refreshTick,
  ])

  async function handleLoadMore() {
    if (!hasMore || nextOffset === null || !locationParams || isLoadingMore) {
      return
    }
    setIsLoadingMore(true)
    try {
      if (activeTab === 'restaurants') {
        const res = await searchRestaurantsApi({
          query: debouncedQuery,
          next_offset: String(nextOffset),
          ...locationParams,
        })
        setRestaurants((prev) => [...prev, ...res.items])
        setHasMore(res.has_more)
        setNextOffset(res.next_offset)
      } else if (activeTab === 'dishes') {
        const res = await searchDishesApi({
          query: debouncedQuery,
          next_offset: String(nextOffset),
          ...locationParams,
        })
        setDishes((prev) => [...prev, ...res.items])
        setHasMore(res.has_more)
        setNextOffset(res.next_offset)
      }
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.message || 'Failed to load more results.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  const visibleRestaurants = useMemo(() => {
    if (!onlyOpenRestaurants) return restaurants
    return restaurants.filter((r) => r.is_open)
  }, [restaurants, onlyOpenRestaurants])

  const budget = budgetStatus?.budget ?? null
  const remainingBudget = budget ? toAmount(budget.remaining_budget) : 0
  const dailyTarget =
    budget?.daily_limit !== null && budget?.daily_limit !== undefined
      ? toAmount(budget.daily_limit)
      : maxPriceFilter
        ? Number(maxPriceFilter) || 150
        : 150

  function mapRecommendationToCompare(
    item: AffordabilityRecommendationItemApi,
  ): ComparedMealItem {
    return {
      id: item.item_id,
      name: item.name,
      restaurantId: item.restaurant_id,
      restaurantName: item.restaurant_name,
      cuisines: item.cuisines,
      dietaryLabel:
        item.is_veg === null ? 'Unspecified' : item.is_veg ? 'Veg' : 'Non-Veg',
      price: item.item_price !== null ? toAmount(item.item_price) : null,
      costForTwo:
        item.cost_for_two !== null ? toAmount(item.cost_for_two) : null,
      currency: item.currency,
      rating: item.rating,
      deliveryTime: item.delivery_time,
      distance: null,
      availabilityStatus: item.availability_status,
      source: sourceInfo?.source ?? 'demo',
      isDemo: sourceInfo?.isDemo ?? true,
    }
  }

  function mapDishToCompare(item: DishSearchItemApi): ComparedMealItem {
    return {
      id: item.dish_id,
      name: item.name,
      restaurantId: item.restaurant_id,
      restaurantName: item.restaurant_name ?? 'Swiggy Restaurant',
      cuisines: [],
      dietaryLabel:
        item.is_veg === null ? 'Unspecified' : item.is_veg ? 'Veg' : 'Non-Veg',
      price: item.price !== null ? toAmount(item.price) : null,
      costForTwo: null,
      currency: item.currency,
      rating: item.rating,
      deliveryTime: null,
      distance: null,
      availabilityStatus: item.in_stock ? 'IN_STOCK' : 'OUT_OF_STOCK',
      source: sourceInfo?.source ?? 'demo',
      isDemo: sourceInfo?.isDemo ?? true,
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
                Discover Affordable Food
              </h1>
              {sourceInfo ? (
                <span
                  className={[
                    'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                    sourceInfo.isDemo
                      ? 'bg-brand-warning/15 text-brand-charcoal'
                      : 'bg-brand-success/12 text-brand-success',
                  ].join(' ')}
                >
                  {sourceInfo.isDemo ? 'DEMO MODE' : 'SWIGGY FOOD MCP'}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-brand-charcoal/70">
              Find delicious food that fits your budget.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowLocationInputs((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 py-2 text-xs font-semibold text-brand-charcoal hover:border-brand-orange"
            >
              <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              <span>
                {addressIdInput.trim()
                  ? `Address: ${addressIdInput.trim()}`
                  : latInput.trim() && lngInput.trim()
                    ? `${latInput.trim()}, ${lngInput.trim()}`
                    : 'Set Location (Optional)'}
              </span>
            </button>

            <BudgetIndicator
              remainingMonthlyBudget={remainingBudget}
              dailyMealLimit={dailyTarget}
            />
          </div>
        </div>

        {showLocationInputs ? (
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-brand-charcoal/10 bg-brand-bg p-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="loc-lat"
                className="block text-[11px] font-semibold text-brand-charcoal/70"
              >
                Latitude (-90 to 90)
              </label>
              <input
                id="loc-lat"
                type="number"
                step="any"
                placeholder="e.g. 12.9716"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-brand-charcoal/15 bg-brand-white px-2.5 text-xs text-brand-charcoal focus:border-brand-orange focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="loc-lng"
                className="block text-[11px] font-semibold text-brand-charcoal/70"
              >
                Longitude (-180 to 180)
              </label>
              <input
                id="loc-lng"
                type="number"
                step="any"
                placeholder="e.g. 77.5946"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-brand-charcoal/15 bg-brand-white px-2.5 text-xs text-brand-charcoal focus:border-brand-orange focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="loc-address-id"
                className="block text-[11px] font-semibold text-brand-charcoal/70"
              >
                Or Swiggy Address ID
              </label>
              <input
                id="loc-address-id"
                type="text"
                placeholder="Authenticated addressId"
                value={addressIdInput}
                onChange={(e) => setAddressIdInput(e.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-brand-charcoal/15 bg-brand-white px-2.5 text-xs text-brand-charcoal focus:border-brand-orange focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {locationError ? (
          <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
            {locationError}
          </p>
        ) : null}

        <div className="mt-5">
          <FoodSearchBar
            value={searchInput}
            onChange={setSearchInput}
            onClear={() => setSearchInput('')}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-charcoal/10 pt-4">
          <div
            role="tablist"
            aria-label="Discovery view"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                { id: 'recommendations', label: 'Affordable Picks' },
                { id: 'restaurants', label: 'Restaurants' },
                { id: 'dishes', label: 'Dishes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'rounded-xl px-4 py-2 text-xs font-bold transition-colors',
                  activeTab === tab.id
                    ? 'bg-brand-orange text-brand-white'
                    : 'bg-brand-bg text-brand-charcoal/80 hover:bg-brand-charcoal/10',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'restaurants' ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-brand-charcoal/80">
              <input
                type="checkbox"
                checked={onlyOpenRestaurants}
                onChange={(e) => setOnlyOpenRestaurants(e.target.checked)}
                className="h-4 w-4 rounded accent-brand-orange"
              />
              Open restaurants only
            </label>
          ) : null}
        </div>
      </section>

      {activeTab === 'recommendations' ? (
        <section
          aria-label="Recommendation filters"
          className="grid grid-cols-1 gap-3 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-4 shadow-xs sm:grid-cols-3"
        >
          <div>
            <label
              htmlFor="rec-max-price"
              className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
            >
              Max Meal Price (₹)
            </label>
            <input
              id="rec-max-price"
              type="number"
              min={1}
              placeholder="e.g. 150"
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(e.target.value)}
              className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="rec-dietary"
              className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
            >
              Dietary Preference
            </label>
            <select
              id="rec-dietary"
              value={dietaryFilter}
              onChange={(e) => setDietaryFilter(e.target.value)}
              className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              {DIETARY_FILTER_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rec-cuisine"
              className="block text-[11px] font-semibold tracking-wide text-brand-charcoal/65 uppercase"
            >
              Cuisine
            </label>
            <select
              id="rec-cuisine"
              value={cuisineFilter}
              onChange={(e) => setCuisineFilter(e.target.value)}
              className="mt-1 h-9 w-full rounded-xl border border-brand-charcoal/15 bg-brand-bg px-3 text-xs font-semibold text-brand-charcoal focus:border-brand-orange focus:outline-none"
            >
              <option value="">All Cuisines</option>
              {CUISINE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </section>
      ) : null}

      {sourceInfo?.notice ? (
        <p className="text-xs font-medium text-brand-charcoal/65">
          {sourceInfo.notice}
        </p>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-xs font-semibold text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRefreshTick((prev) => prev + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-white hover:bg-red-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-brand-charcoal/10 bg-brand-white p-12">
          <Loader2
            className="h-6 w-6 animate-spin text-brand-orange"
            aria-hidden="true"
          />
          <span className="ml-2.5 text-sm font-semibold text-brand-charcoal">
            Searching {activeTab}...
          </span>
        </div>
      ) : activeTab === 'recommendations' ? (
        recommendations.length === 0 ? (
          <EmptyDiscoveryState message="No affordable meal recommendations matched your current criteria." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recommendations.map((item) => {
              const priceNum =
                item.item_price !== null ? toAmount(item.item_price) : null
              const compared = isCompared(item.item_id)
              return (
                <article
                  key={item.item_id}
                  className="flex flex-col justify-between rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={[
                          'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                          item.affordability_status === 'affordable'
                            ? 'bg-brand-success/12 text-brand-success'
                            : item.affordability_status === 'over_budget'
                              ? 'bg-red-500/10 text-red-700'
                              : 'bg-brand-charcoal/10 text-brand-charcoal/75',
                        ].join(' ')}
                      >
                        {item.affordability_status === 'affordable'
                          ? 'Within Budget'
                          : item.affordability_status === 'over_budget'
                            ? 'Above Budget'
                            : 'Price Unknown'}
                      </span>
                      <span className="rounded-full bg-brand-orange/12 px-2.5 py-0.5 text-[11px] font-bold text-brand-orange">
                        Score {item.score}
                      </span>
                    </div>

                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-brand-charcoal">
                          {item.name}
                        </h2>
                        <p className="truncate text-xs text-brand-charcoal/65">
                          {item.restaurant_name} · {item.availability_status}
                        </p>
                      </div>
                      <span className="shrink-0 text-lg font-bold text-brand-orange">
                        {priceNum !== null ? `₹${priceNum}` : 'N/A'}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-brand-charcoal/70">
                      {item.rating !== null ? (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star
                            className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                            aria-hidden="true"
                          />
                          {item.rating.toFixed(1)}
                        </span>
                      ) : null}
                      {item.delivery_time !== null ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.delivery_time} mins
                        </span>
                      ) : null}
                    </div>

                    {item.reasons.length > 0 ? (
                      <p className="mt-3 text-xs text-brand-charcoal/65">
                        {item.reasons.join(' ')}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 border-t border-brand-charcoal/10 pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        toggleCompareItem(mapRecommendationToCompare(item))
                      }
                      className={[
                        'inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                        compared
                          ? 'bg-brand-charcoal text-brand-white'
                          : 'bg-brand-orange/12 text-brand-orange hover:bg-brand-orange hover:text-brand-white',
                      ].join(' ')}
                    >
                      {compared ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Added to Comparison
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Compare Meal
                        </>
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )
      ) : activeTab === 'restaurants' ? (
        visibleRestaurants.length === 0 ? (
          <EmptyDiscoveryState message="No restaurants matched your search criteria." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleRestaurants.map((rest) => (
              <article
                key={rest.restaurant_id}
                className="flex flex-col justify-between rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className={[
                          'inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                          rest.is_open
                            ? 'bg-brand-success/12 text-brand-success'
                            : 'bg-red-500/12 text-red-700',
                        ].join(' ')}
                      >
                        {rest.availability_status}
                      </span>
                      <h2 className="mt-2 truncate text-base font-bold text-brand-charcoal">
                        {rest.name}
                      </h2>
                      <p className="truncate text-xs text-brand-charcoal/65">
                        {rest.cuisines.length > 0
                          ? rest.cuisines.join(', ')
                          : 'Cuisine info unavailable'}
                      </p>
                    </div>
                    <Store
                      className="h-5 w-5 shrink-0 text-brand-orange"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-brand-charcoal/75">
                    {rest.rating !== null ? (
                      <span className="inline-flex items-center gap-1">
                        <Star
                          className="h-3.5 w-3.5 fill-brand-warning text-brand-warning"
                          aria-hidden="true"
                        />
                        {rest.rating.toFixed(1)}
                      </span>
                    ) : null}
                    {rest.delivery_time !== null ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {rest.delivery_time} mins
                      </span>
                    ) : null}
                    {rest.distance !== null ? (
                      <span>{rest.distance} km</span>
                    ) : null}
                  </div>

                  {rest.cost_for_two !== null ? (
                    <p className="mt-2 text-xs font-semibold text-brand-charcoal/70">
                      Cost for two: ₹{toAmount(rest.cost_for_two)}
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 border-t border-brand-charcoal/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveMenuRestaurant(rest)}
                    className="w-full rounded-xl bg-brand-orange px-3 py-2 text-xs font-bold text-brand-white hover:opacity-95"
                  >
                    {rest.is_open ? 'View Menu' : 'Browse Menu (Closed)'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : dishes.length === 0 ? (
        <EmptyDiscoveryState message="No dishes matched your search query." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {dishes.map((dish) => {
            const priceNum = dish.price !== null ? toAmount(dish.price) : null
            const compared = isCompared(dish.dish_id)
            return (
              <article
                key={dish.dish_id}
                className="flex flex-col justify-between rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={[
                        'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                        dish.in_stock
                          ? 'bg-brand-success/12 text-brand-success'
                          : 'bg-red-500/12 text-red-700',
                      ].join(' ')}
                    >
                      {dish.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                    {dish.is_veg !== null ? (
                      <span className="rounded-full bg-brand-bg px-2.5 py-0.5 text-[11px] font-semibold text-brand-charcoal">
                        {dish.is_veg ? 'Veg' : 'Non-Veg'}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-brand-charcoal">
                        {dish.name}
                      </h2>
                      <p className="truncate text-xs text-brand-charcoal/65">
                        {dish.restaurant_name ?? 'Restaurant'}
                      </p>
                    </div>
                    <span className="shrink-0 text-lg font-bold text-brand-orange">
                      {priceNum !== null ? `₹${priceNum}` : 'N/A'}
                    </span>
                  </div>

                  {dish.description ? (
                    <p className="mt-2 text-xs text-brand-charcoal/70">
                      {dish.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 border-t border-brand-charcoal/10 pt-3">
                  <button
                    type="button"
                    onClick={() => toggleCompareItem(mapDishToCompare(dish))}
                    className={[
                      'inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                      compared
                        ? 'bg-brand-charcoal text-brand-white'
                        : 'bg-brand-orange/12 text-brand-orange hover:bg-brand-orange hover:text-brand-white',
                    ].join(' ')}
                  >
                    {compared ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Added to Comparison
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Compare Dish
                      </>
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {hasMore ? (
        <div className="text-center">
          <button
            type="button"
            disabled={isLoadingMore}
            onClick={handleLoadMore}
            className="rounded-xl border border-brand-charcoal/15 bg-brand-white px-5 py-2.5 text-xs font-bold text-brand-charcoal shadow-xs hover:border-brand-orange"
          >
            {isLoadingMore ? 'Loading more...' : 'Load More Results'}
          </button>
        </div>
      ) : null}

      <ComparisonBar
        selectedItems={comparedItems}
        onRemoveItem={removeCompareId}
        onClearAll={clearComparison}
      />

      <RestaurantMenuModal
        restaurant={activeMenuRestaurant}
        locationParams={locationParams ?? {}}
        isCompared={isCompared}
        onToggleCompare={toggleCompareItem}
        onClose={() => setActiveMenuRestaurant(null)}
      />
    </div>
  )
}

function EmptyDiscoveryState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
        <UtensilsCrossed className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-bold text-brand-charcoal">
        {message}
      </h2>
    </div>
  )
}
