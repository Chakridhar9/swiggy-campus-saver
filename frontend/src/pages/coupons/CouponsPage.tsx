import { AlertTriangle, Loader2, RefreshCw, TicketX } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BestCouponBanner } from '../../components/coupons/BestCouponBanner'
import { CouponCard } from '../../components/coupons/CouponCard'
import { CouponDashboardStats } from '../../components/coupons/CouponDashboardStats'
import { CouponDetailsModal } from '../../components/coupons/CouponDetailsModal'
import { CouponFilters } from '../../components/coupons/CouponFilters'
import { CouponOptimizer } from '../../components/coupons/CouponOptimizer'
import { CouponRedemptionHistory } from '../../components/coupons/CouponRedemptionHistory'
import { SavingsBreakdown } from '../../components/coupons/SavingsBreakdown'
import { useFinance } from '../../contexts/FinanceContext'
import {
  getCouponsApi,
  getMyRedemptionsApi,
  optimiseCouponsApi,
  redeemCouponApi,
  validateCouponApi,
} from '../../services/modules/couponService'
import type { ApiError } from '../../types/api'
import type {
  BestCouponRecommendation,
  CouponCategory,
  CouponEligibilityStatus,
  CouponEvaluation,
  CouponSortOption,
  DemoCoupon,
} from '../../types/coupon'
import type {
  CouponApi,
  CouponOptimiseResponseApi,
  CouponRedemptionApi,
  CouponValidationResultApi,
} from '../../types/couponApi'
import { toAmount } from '../../types/financeApi'

function mapEligibilityStatus(status: string): CouponEligibilityStatus {
  switch (status) {
    case 'ELIGIBLE':
      return 'Eligible'
    case 'MIN_ORDER_NOT_MET':
      return 'Minimum order not reached'
    case 'EXPIRED':
      return 'Expired'
    case 'RESTAURANT_NOT_APPLICABLE':
    default:
      return 'Restaurant not applicable'
  }
}

function mapCouponToUi(coupon: CouponApi): DemoCoupon {
  const category: DemoCoupon['category'] = coupon.applicable_restaurant_id
    ? 'Restaurant-Specific Offers'
    : coupon.discount_type === 'PERCENTAGE'
      ? 'Percentage Discounts'
      : 'Flat Discounts'

  return {
    id: coupon.id,
    name: coupon.title,
    code: coupon.code,
    category,
    discountType: coupon.discount_type === 'PERCENTAGE' ? 'percentage' : 'flat',
    discountValue: toAmount(coupon.discount_value),
    maxDiscount:
      coupon.max_discount_amount !== null
        ? toAmount(coupon.max_discount_amount)
        : null,
    minOrderValue: toAmount(coupon.min_order_amount),
    expiryDate: coupon.expiry_date.slice(0, 10),
    applicableRestaurant:
      coupon.applicable_restaurant_id ?? 'All Restaurants',
    description: coupon.description ?? coupon.title,
    restrictions:
      coupon.terms_and_restrictions.length > 0
        ? coupon.terms_and_restrictions
        : ['Subject to backend coupon eligibility rules.'],
  }
}

export function CouponsPage() {
  const { budgetStatus } = useFinance()
  const remainingBudget = budgetStatus?.budget
    ? toAmount(budgetStatus.budget.remaining_budget)
    : null

  const [cartSubtotal, setCartSubtotal] = useState<number>(200)
  const [restaurantId, setRestaurantId] = useState<string>('')

  const [coupons, setCoupons] = useState<CouponApi[]>([])
  const [catalogSource, setCatalogSource] = useState<string>('database')
  const [catalogNote, setCatalogNote] = useState<string>('')
  const [isLoadingCatalog, setIsLoadingCatalog] = useState<boolean>(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [catalogReloadTick, setCatalogReloadTick] = useState<number>(0)

  const [optimiseResult, setOptimiseResult] =
    useState<CouponOptimiseResponseApi | null>(null)
  const [isOptimising, setIsOptimising] = useState<boolean>(false)
  const [optimiseError, setOptimiseError] = useState<string | null>(null)
  const [optimiseTick, setOptimiseTick] = useState<number>(0)

  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    null,
  )
  const [validatedSelection, setValidatedSelection] =
    useState<CouponValidationResultApi | null>(null)
  const [isValidating, setIsValidating] = useState<boolean>(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const [isRedeeming, setIsRedeeming] = useState<boolean>(false)
  const [redemptionFeedback, setRedemptionFeedback] = useState<string | null>(
    null,
  )

  const [redemptions, setRedemptions] = useState<CouponRedemptionApi[]>([])
  const [isLoadingRedemptions, setIsLoadingRedemptions] =
    useState<boolean>(true)
  const [redemptionsError, setRedemptionsError] = useState<string | null>(null)
  const [redemptionsTick, setRedemptionsTick] = useState<number>(0)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] =
    useState<CouponCategory>('All Offers')
  const [sortBy, setSortBy] = useState<CouponSortOption>('highest-savings')
  const [eligibleOnly, setEligibleOnly] = useState(false)
  const [activeDetailEvaluation, setActiveDetailEvaluation] =
    useState<CouponEvaluation | null>(null)

  // Load coupon catalogue from backend
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCatalog() {
      setIsLoadingCatalog(true)
      setCatalogError(null)
      try {
        const res = await getCouponsApi(false, controller.signal)
        if (!active) return
        setCoupons(res.items)
        setCatalogSource(res.source)
        setCatalogNote(res.note)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        const apiErr = err as ApiError
        setCatalogError(
          apiErr.message || 'Unable to load coupons from the backend.',
        )
      } finally {
        if (active) setIsLoadingCatalog(false)
      }
    }

    void loadCatalog()
    return () => {
      active = false
      controller.abort()
    }
  }, [catalogReloadTick])

  // Load redemption history from backend
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadRedemptions() {
      setIsLoadingRedemptions(true)
      setRedemptionsError(null)
      try {
        const res = await getMyRedemptionsApi(controller.signal)
        if (!active) return
        setRedemptions(res.items)
      } catch (err) {
        if (!active || controller.signal.aborted) return
        const apiErr = err as ApiError
        setRedemptionsError(
          apiErr.message || 'Unable to load redemption history.',
        )
      } finally {
        if (active) setIsLoadingRedemptions(false)
      }
    }

    void loadRedemptions()
    return () => {
      active = false
      controller.abort()
    }
  }, [redemptionsTick])

  // Debounced backend coupon optimisation whenever cartSubtotal or restaurantId changes
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const timer = setTimeout(() => {
      async function runOptimise() {
        setIsOptimising(true)
        setOptimiseError(null)
        try {
          const res = await optimiseCouponsApi(
            {
              cart_subtotal: cartSubtotal.toFixed(2),
              restaurant_id: restaurantId.trim() || null,
            },
            controller.signal,
          )
          if (!active) return
          setOptimiseResult(res)
        } catch (err) {
          if (!active || controller.signal.aborted) return
          const apiErr = err as ApiError
          setOptimiseError(
            apiErr.message || 'Unable to optimise coupons for this cart.',
          )
        } finally {
          if (active) setIsOptimising(false)
        }
      }

      void runOptimise()
    }, 250)

    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [cartSubtotal, restaurantId, optimiseTick])

  const restaurantOptions = useMemo(() => {
    const set = new Set<string>()
    for (const c of coupons) {
      if (c.applicable_restaurant_id) {
        set.add(c.applicable_restaurant_id)
      }
    }
    return Array.from(set).sort()
  }, [coupons])

  const validationByCode = useMemo(() => {
    const map = new Map<string, CouponValidationResultApi>()
    if (optimiseResult) {
      for (const item of optimiseResult.eligible_coupons) {
        map.set(item.coupon_code, item)
      }
      for (const item of optimiseResult.ineligible_coupons) {
        map.set(item.coupon_code, item)
      }
    }
    return map
  }, [optimiseResult])

  const evaluations = useMemo<CouponEvaluation[]>(() => {
    return coupons.map((coupon) => {
      const uiCoupon = mapCouponToUi(coupon)
      const val = validationByCode.get(coupon.code)
      if (!val) {
        return {
          coupon: uiCoupon,
          status: 'Eligible',
          isEligible: false,
          actualSavings: 0,
          reason: 'Evaluating eligibility...',
        }
      }
      return {
        coupon: uiCoupon,
        status: mapEligibilityStatus(val.eligibility_status),
        isEligible: val.is_eligible,
        actualSavings: toAmount(val.actual_discount),
        reason: val.reason,
      }
    })
  }, [coupons, validationByCode])

  const bestRecommendation = useMemo<BestCouponRecommendation | null>(() => {
    const best = optimiseResult?.best_coupon
    if (!best) return null
    const matchingEval = evaluations.find(
      (e) => e.coupon.code === best.coupon_code,
    )
    if (!matchingEval) return null
    return {
      evaluation: matchingEval,
      explanation: `${best.reason} Selected by backend optimiser for highest actual subtotal savings.`,
    }
  }, [optimiseResult, evaluations])

  const currentAppliedEval = useMemo(() => {
    if (!appliedCouponCode) return null
    return evaluations.find((e) => e.coupon.code === appliedCouponCode) ?? null
  }, [appliedCouponCode, evaluations])

  const isAppliedCouponInvalid = Boolean(
    currentAppliedEval && !currentAppliedEval.isEligible,
  )

  const effectiveAppliedEval =
    currentAppliedEval && currentAppliedEval.isEligible
      ? currentAppliedEval
      : null

  const appliedDiscount = effectiveAppliedEval
    ? effectiveAppliedEval.actualSavings
    : validatedSelection &&
        validatedSelection.coupon_code === appliedCouponCode &&
        validatedSelection.is_eligible
      ? toAmount(validatedSelection.actual_discount)
      : 0

  const finalSubtotal = Math.max(0, cartSubtotal - appliedDiscount)

  const handleApplyCouponById = useCallback(
    async (couponId: string) => {
      const target = coupons.find((c) => c.id === couponId)
      if (!target || isValidating) return

      setIsValidating(true)
      setValidationError(null)
      setRedemptionFeedback(null)

      try {
        const result = await validateCouponApi({
          coupon_code: target.code,
          cart_subtotal: cartSubtotal.toFixed(2),
          restaurant_id: restaurantId.trim() || null,
        })
        if (!result.is_eligible) {
          setAppliedCouponCode(null)
          setValidatedSelection(null)
          setValidationError(`${target.code}: ${result.reason}`)
          return
        }
        setAppliedCouponCode(result.coupon_code)
        setValidatedSelection(result)
      } catch (err) {
        const apiErr = err as ApiError
        setValidationError(apiErr.message || 'Unable to validate coupon.')
      } finally {
        setIsValidating(false)
      }
    },
    [coupons, cartSubtotal, restaurantId, isValidating],
  )

  const handleRecordPrototypeRedemption = useCallback(async () => {
    if (!effectiveAppliedEval || isRedeeming) return
    setIsRedeeming(true)
    setValidationError(null)
    setRedemptionFeedback(null)

    try {
      const record = await redeemCouponApi({
        coupon_code: effectiveAppliedEval.coupon.code,
        cart_subtotal: cartSubtotal.toFixed(2),
        restaurant_id: restaurantId.trim() || null,
      })
      setRedemptionFeedback(
        `Prototype redemption recorded for ${record.coupon_code} (-₹${toAmount(record.actual_discount).toFixed(2)}).`,
      )
      setRedemptionsTick((t) => t + 1)
      setOptimiseTick((t) => t + 1)
    } catch (err) {
      const apiErr = err as ApiError
      setValidationError(
        apiErr.message || 'Unable to record prototype redemption.',
      )
    } finally {
      setIsRedeeming(false)
    }
  }, [effectiveAppliedEval, cartSubtotal, restaurantId, isRedeeming])

  const filteredEvaluations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = evaluations.filter((evaluation) => {
      const { coupon, isEligible } = evaluation

      if (eligibleOnly && !isEligible) return false

      if (
        selectedCategory !== 'All Offers' &&
        coupon.category !== selectedCategory
      ) {
        return false
      }

      if (query) {
        const matches =
          coupon.name.toLowerCase().includes(query) ||
          coupon.code.toLowerCase().includes(query) ||
          coupon.applicableRestaurant.toLowerCase().includes(query) ||
          coupon.category.toLowerCase().includes(query)
        if (!matches) return false
      }

      return true
    })

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'lowest-min-order':
          return a.coupon.minOrderValue - b.coupon.minOrderValue
        case 'expiring-soon':
          return a.coupon.expiryDate.localeCompare(b.coupon.expiryDate)
        case 'highest-savings':
        default:
          if (b.actualSavings !== a.actualSavings) {
            return b.actualSavings - a.actualSavings
          }
          return Number(b.isEligible) - Number(a.isEligible)
      }
    })
  }, [evaluations, eligibleOnly, selectedCategory, searchQuery, sortBy])

  function handleResetFilters() {
    setSearchQuery('')
    setSelectedCategory('All Offers')
    setSortBy('highest-savings')
    setEligibleOnly(false)
  }

  const eligibleCount = optimiseResult?.eligible_coupons.length ?? 0
  const bestDiscountAmount = optimiseResult
    ? toAmount(optimiseResult.estimated_savings)
    : 0

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
              Smart Coupon Centre
            </h1>
            <p className="mt-1 text-sm text-brand-charcoal/70">
              {catalogNote ||
                'Evaluate coupons against your cart subtotal using the backend optimisation engine.'}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              catalogSource === 'demo' || catalogSource === 'mixed'
                ? 'bg-brand-warning/15 text-brand-charcoal'
                : 'bg-brand-success/12 text-brand-success'
            }`}
          >
            {catalogSource === 'demo'
              ? 'Demo Coupons (Backend)'
              : catalogSource === 'mixed'
                ? 'Database & Demo Coupons'
                : 'Database Coupons'}
          </span>
        </div>
      </section>

      {catalogError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs font-semibold text-red-700"
        >
          <span>{catalogError}</span>
          <button
            type="button"
            onClick={() => setCatalogReloadTick((t) => t + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-brand-orange shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      {optimiseError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-xs font-semibold text-red-700"
        >
          <span>{optimiseError}</span>
          <button
            type="button"
            onClick={() => setOptimiseTick((t) => t + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-brand-orange shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Optimise
          </button>
        </div>
      ) : null}

      <CouponDashboardStats
        totalCoupons={coupons.length}
        eligibleCount={eligibleCount}
        bestDiscountAmount={bestDiscountAmount}
        potentialSavings={
          effectiveAppliedEval
            ? effectiveAppliedEval.actualSavings
            : bestDiscountAmount
        }
      />

      <CouponOptimizer
        cartSubtotal={cartSubtotal}
        restaurantId={restaurantId}
        restaurantOptions={restaurantOptions}
        isOptimising={isOptimising}
        onOrderAmountChange={(amount) => {
          setRedemptionFeedback(null)
          setCartSubtotal(amount)
        }}
        onRestaurantChange={(rest) => {
          setRedemptionFeedback(null)
          setRestaurantId(rest)
        }}
      />

      <BestCouponBanner
        recommendation={bestRecommendation}
        appliedCouponId={effectiveAppliedEval?.coupon.id ?? null}
        isLoading={isOptimising && !optimiseResult}
        isApplying={isValidating}
        onApplyBest={(id) => void handleApplyCouponById(id)}
      />

      {validationError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs font-semibold text-red-700"
        >
          <span>{validationError}</span>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="font-bold text-brand-orange hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {isAppliedCouponInvalid && currentAppliedEval ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-warning/40 bg-brand-warning/12 px-5 py-3.5 text-xs text-brand-charcoal"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-brand-warning"
              aria-hidden="true"
            />
            <span>
              <strong>{currentAppliedEval.coupon.code}</strong> is no longer
              eligible: {currentAppliedEval.reason}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setAppliedCouponCode(null)
              setValidatedSelection(null)
            }}
            className="font-bold text-brand-orange hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <SavingsBreakdown
        cartSubtotal={cartSubtotal}
        appliedDiscount={appliedDiscount}
        finalSubtotal={finalSubtotal}
        selectedEvaluation={effectiveAppliedEval}
        remainingBudget={remainingBudget}
        feeDisclaimer={
          optimiseResult?.fee_disclaimer ??
          'Subtotal discount only; taxes, delivery, and platform fees are not included.'
        }
        isRedeeming={isRedeeming}
        redemptionFeedback={redemptionFeedback}
        onRemoveSelected={() => {
          setAppliedCouponCode(null)
          setValidatedSelection(null)
          setRedemptionFeedback(null)
        }}
        onRecordPrototypeRedemption={() =>
          void handleRecordPrototypeRedemption()
        }
      />

      <CouponFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        eligibleOnly={eligibleOnly}
        onEligibleOnlyChange={setEligibleOnly}
        resultCount={filteredEvaluations.length}
      />

      {isLoadingCatalog ? (
        <section className="flex items-center justify-center gap-2 rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10 text-sm font-medium text-brand-charcoal/70 shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-brand-orange" aria-hidden="true" />
          Loading coupons from backend...
        </section>
      ) : filteredEvaluations.length === 0 ? (
        <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-10 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-orange/12 text-brand-orange">
            <TicketX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold text-brand-charcoal">
            {coupons.length === 0
              ? 'No coupons available in the database'
              : 'No matching coupons found'}
          </h2>
          <p className="mt-1 text-sm text-brand-charcoal/65">
            {coupons.length === 0
              ? 'Seed development demo coupons or add coupons to the backend database.'
              : 'Try clearing your search query, switching categories, or turning off the eligible-only filter.'}
          </p>
          {coupons.length > 0 ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 rounded-xl bg-brand-orange px-4 py-2 text-xs font-semibold text-brand-white hover:opacity-95"
            >
              Reset Coupon Filters
            </button>
          ) : null}
        </section>
      ) : (
        <section
          aria-label="Coupon offers list"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredEvaluations.map((evaluation) => {
            const rawCoupon = coupons.find((c) => c.id === evaluation.coupon.id)
            return (
              <CouponCard
                key={evaluation.coupon.id}
                evaluation={evaluation}
                source={rawCoupon?.source}
                isApplied={
                  effectiveAppliedEval?.coupon.id === evaluation.coupon.id
                }
                isBestOffer={
                  bestRecommendation?.evaluation.coupon.id ===
                  evaluation.coupon.id
                }
                isApplying={isValidating}
                onApply={(id) => void handleApplyCouponById(id)}
                onRemove={() => {
                  setAppliedCouponCode(null)
                  setValidatedSelection(null)
                  setRedemptionFeedback(null)
                }}
                onViewDetails={setActiveDetailEvaluation}
              />
            )
          })}
        </section>
      )}

      <CouponRedemptionHistory
        redemptions={redemptions}
        isLoading={isLoadingRedemptions}
        error={redemptionsError}
        onRetry={() => setRedemptionsTick((t) => t + 1)}
      />

      <CouponDetailsModal
        evaluation={activeDetailEvaluation}
        isApplied={
          activeDetailEvaluation
            ? effectiveAppliedEval?.coupon.id === activeDetailEvaluation.coupon.id
            : false
        }
        onClose={() => setActiveDetailEvaluation(null)}
        onApply={(id) => void handleApplyCouponById(id)}
        onRemove={() => {
          setAppliedCouponCode(null)
          setValidatedSelection(null)
          setRedemptionFeedback(null)
        }}
      />
    </div>
  )
}
