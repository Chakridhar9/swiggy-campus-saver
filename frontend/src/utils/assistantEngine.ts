import {
  ALL_CAMPUS_RESTAURANTS_LABEL,
  DEMO_COUPONS,
} from '../constants/couponDemoData'
import { DEMO_FOOD_ITEMS } from '../constants/foodDiscoveryData'
import { ROUTES } from '../constants/routes'
import type {
  AssistantConversationContext,
  AssistantCouponSummary,
  AssistantMessage,
} from '../types/assistant'
import type { FoodDiscoveryItem, SortOption } from '../types/food'
import { parseAssistantQuery } from './assistantIntent'
import {
  calculateBudgetMetrics,
  calculateCategoryBreakdown,
  calculateWeeklySpending,
} from './budgetCalculations'
import { loadBudgetSettings, loadExpenses } from './budgetStorage'
import {
  evaluateCoupon,
  findBestCoupon,
  formatCouponDiscountLabel,
} from './couponOptimizer'
import { filterAndSortFoodItems } from './foodFilters'
import { loadFoodPreferences } from './profileStorage'

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function buildMessage(
  partial: Omit<AssistantMessage, 'id' | 'timestamp' | 'role'>,
): AssistantMessage {
  return {
    id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: 'assistant',
    timestamp: nowTimeLabel(),
    ...partial,
  }
}

export function runDeterministicAssistant(
  rawQuery: string,
  context: AssistantConversationContext,
): { message: AssistantMessage; nextContext: AssistantConversationContext } {
  const parsed = parseAssistantQuery(rawQuery, context)
  const settings = loadBudgetSettings()
  const expenses = loadExpenses()
  const metrics = calculateBudgetMetrics(settings.monthlyBudget, expenses)

  if (parsed.intent === 'greeting') {
    return {
      message: buildMessage({
        intent: 'greeting',
        content:
          'Hello! Ask me to find affordable meals, check your remaining budget, optimise demonstration coupons, or analyse your recorded expenses.',
      }),
      nextContext: { ...context, lastIntent: 'greeting' },
    }
  }

  if (parsed.intent === 'food_discovery') {
    const baseItems: FoodDiscoveryItem[] = parsed.isFollowUp
      ? context.lastFoodItems
      : DEMO_FOOD_ITEMS

    const savedFoodPrefs = loadFoodPreferences()
    const effectiveDietary =
      parsed.dietary ??
      (parsed.isFollowUp ? context.lastFoodFilters.dietary : undefined) ??
      savedFoodPrefs.dietary
    const effectiveMaxPrice =
      parsed.maxPrice ??
      (parsed.isFollowUp ? context.lastFoodFilters.maxPrice : undefined)
    const effectiveCuisine =
      parsed.cuisine ??
      (parsed.isFollowUp ? context.lastFoodFilters.cuisine : undefined)

    let sortBy: SortOption = 'best-value'
    if (parsed.wantsCheapest) sortBy = 'lowest-price'
    else if (parsed.wantsFastest) sortBy = 'fastest-delivery'
    else if (parsed.wantsHighestRated) sortBy = 'highest-rated'

    const matched = filterAndSortFoodItems(baseItems, {
      searchQuery: '',
      budgetPreset: effectiveMaxPrice !== undefined ? 'custom' : 'all',
      customMinPrice: 0,
      customMaxPrice: effectiveMaxPrice ?? 10000,
      dietary: effectiveDietary,
      selectedCuisines: effectiveCuisine ? [effectiveCuisine] : [],
      sortBy,
    })

    if (matched.length === 0) {
      return {
        message: buildMessage({
          intent: 'food_discovery',
          content:
            'No demonstration dishes matched those exact filters. Try raising your price limit or broadening your dietary preference in Smart Food Discovery.',
          actionLink: { label: 'Open Discover Food', to: ROUTES.DISCOVER },
        }),
        nextContext: {
          lastIntent: 'food_discovery',
          lastFoodItems: [],
          lastFoodFilters: {
            maxPrice: effectiveMaxPrice,
            dietary: effectiveDietary,
            cuisine: effectiveCuisine,
          },
        },
      }
    }

    const topItems = parsed.wantsCheapest ? [matched[0]] : matched.slice(0, 3)

    let summary = `Here ${topItems.length === 1 ? 'is the best matching demonstration dish' : `are ${topItems.length} matching demonstration dishes`}`
    if (effectiveMaxPrice !== undefined) {
      summary += ` under ₹${effectiveMaxPrice}`
    }
    if (effectiveDietary !== 'All') {
      summary += ` (${effectiveDietary})`
    }
    if (effectiveCuisine) {
      summary += ` in ${effectiveCuisine}`
    }
    if (parsed.wantsCheapest) {
      summary = `The cheapest matching option is ${topItems[0].name} at ₹${topItems[0].price} from ${topItems[0].restaurant}.`
    } else {
      summary += '. Note: these are demonstration menu items, not live Swiggy listings.'
    }

    return {
      message: buildMessage({
        intent: 'food_discovery',
        content: summary,
        foodItems: topItems,
        actionLink: { label: 'Explore All in Discover Food', to: ROUTES.DISCOVER },
      }),
      nextContext: {
        lastIntent: 'food_discovery',
        lastFoodItems: matched,
        lastFoodFilters: {
          maxPrice: effectiveMaxPrice,
          dietary: effectiveDietary,
          cuisine: effectiveCuisine,
        },
      },
    }
  }

  if (parsed.intent === 'budget_guidance') {
    if (metrics.monthlyBudget <= 0) {
      return {
        message: buildMessage({
          intent: 'budget_guidance',
          content:
            'You have not configured a monthly budget yet. Please set your monthly budget on the My Budget page to unlock daily safe spend guidance.',
          actionLink: { label: 'Configure My Budget', to: ROUTES.BUDGET },
        }),
        nextContext: { ...context, lastIntent: 'budget_guidance' },
      }
    }

    const remainingText =
      metrics.remainingBudget >= 0
        ? `₹${metrics.remainingBudget.toLocaleString('en-IN')} remaining`
        : `exceeded by ₹${Math.abs(metrics.remainingBudget).toLocaleString('en-IN')}`

    return {
      message: buildMessage({
        intent: 'budget_guidance',
        content: `Your monthly budget is ₹${metrics.monthlyBudget.toLocaleString('en-IN')}. You have spent ₹${metrics.totalSpent.toLocaleString('en-IN')} (${metrics.utilisationPercent}% used), leaving ${remainingText}. Across the ${metrics.remainingDaysInMonth} remaining days this month, your daily safe spend is ₹${metrics.dailySafeSpend.toLocaleString('en-IN')}/day.`,
        actionLink: { label: 'Manage My Budget', to: ROUTES.BUDGET },
      }),
      nextContext: { ...context, lastIntent: 'budget_guidance' },
    }
  }

  if (parsed.intent === 'coupon_optimisation') {
    const referenceOrderAmount = parsed.maxPrice ?? 180
    const demoCart = {
      orderAmount: referenceOrderAmount,
      restaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
      estimatedDeliveryCharge: 25,
    }

    const evaluations = DEMO_COUPONS.map((coupon) =>
      evaluateCoupon(coupon, demoCart),
    )
    const best = findBestCoupon(evaluations, demoCart)
    const eligible = evaluations
      .filter((e) => e.isEligible && e.actualSavings > 0)
      .sort((a, b) => b.actualSavings - a.actualSavings)

    if (!best || eligible.length === 0) {
      return {
        message: buildMessage({
          intent: 'coupon_optimisation',
          content: `No demonstration coupons are eligible for a ₹${referenceOrderAmount} order. Try an order of ₹99+ for Free Delivery or ₹129+ for Flat Discounts in the Smart Coupon Centre.`,
          actionLink: { label: 'Open Smart Coupons', to: ROUTES.COUPONS },
        }),
        nextContext: { ...context, lastIntent: 'coupon_optimisation' },
      }
    }

    const topCoupons: AssistantCouponSummary[] = eligible
      .slice(0, 3)
      .map((ev) => ({
        id: ev.coupon.id,
        couponName: ev.coupon.name,
        code: ev.coupon.code,
        discountLabel: formatCouponDiscountLabel(ev.coupon),
        actualSavings: ev.actualSavings,
        minOrderValue: ev.coupon.minOrderValue,
        reason: ev.reason,
        isBest: ev.coupon.id === best.evaluation.coupon.id,
      }))

    return {
      message: buildMessage({
        intent: 'coupon_optimisation',
        content: `For a ₹${referenceOrderAmount} demonstration order, ${best.evaluation.coupon.name} (${best.evaluation.coupon.code}) saves you the most: ₹${best.evaluation.actualSavings} (min. order ₹${best.evaluation.coupon.minOrderValue}). All expired or inapplicable offers were excluded.`,
        couponRecommendations: topCoupons,
        actionLink: { label: 'Open Smart Coupon Centre', to: ROUTES.COUPONS },
      }),
      nextContext: { ...context, lastIntent: 'coupon_optimisation' },
    }
  }

  if (parsed.intent === 'spending_analysis') {
    if (expenses.length === 0) {
      return {
        message: buildMessage({
          intent: 'spending_analysis',
          content:
            'You have no recorded expenses yet. Add your meal expenses on the My Budget page to see category and weekly spending analysis.',
          actionLink: { label: 'Go to My Budget', to: ROUTES.BUDGET },
        }),
        nextContext: { ...context, lastIntent: 'spending_analysis' },
      }
    }

    const categoryTotals = calculateCategoryBreakdown(expenses)
    const weeklyTotals = calculateWeeklySpending(expenses)

    if (parsed.requestedCategory) {
      const catEntry = categoryTotals.find(
        (c) => c.category.toLowerCase() === parsed.requestedCategory?.toLowerCase(),
      )
      const catAmount = catEntry?.amount ?? 0
      return {
        message: buildMessage({
          intent: 'spending_analysis',
          content: `You have spent ₹${catAmount.toLocaleString('en-IN')} on ${parsed.requestedCategory} out of ₹${metrics.totalSpent.toLocaleString('en-IN')} total recorded spending this month. Your remaining budget is ₹${Math.max(0, metrics.remainingBudget).toLocaleString('en-IN')}.`,
          actionLink: { label: 'View Budget & Expenses', to: ROUTES.BUDGET },
        }),
        nextContext: { ...context, lastIntent: 'spending_analysis' },
      }
    }

    const sortedCategories = [...categoryTotals].sort(
      (a, b) => b.amount - a.amount,
    )
    const topCategory = sortedCategories[0]
    const peakDay = [...weeklyTotals].sort((a, b) => b.amount - a.amount)[0]

    return {
      message: buildMessage({
        intent: 'spending_analysis',
        content: `Your total recorded spending is ₹${metrics.totalSpent.toLocaleString('en-IN')} (${metrics.utilisationPercent}% of your ₹${metrics.monthlyBudget.toLocaleString('en-IN')} budget), with ₹${Math.max(0, metrics.remainingBudget).toLocaleString('en-IN')} remaining. Your highest spending category is ${topCategory.category} at ₹${topCategory.amount.toLocaleString('en-IN')}, and your highest-spend day is ${peakDay.day} (₹${peakDay.amount.toLocaleString('en-IN')}).`,
        actionLink: { label: 'Inspect Full Analytics', to: ROUTES.BUDGET },
      }),
      nextContext: { ...context, lastIntent: 'spending_analysis' },
    }
  }

  if (parsed.intent === 'savings_recommendations') {
    const categoryTotals = calculateCategoryBreakdown(expenses)
    const sortedCategories = [...categoryTotals].sort(
      (a, b) => b.amount - a.amount,
    )
    const topCategory = sortedCategories[0]

    const affordablePicks = filterAndSortFoodItems(DEMO_FOOD_ITEMS, {
      searchQuery: '',
      budgetPreset: 'custom',
      customMinPrice: 0,
      customMaxPrice: 130,
      dietary: 'All',
      selectedCuisines: [],
      sortBy: 'best-value',
    }).slice(0, 3)

    const demoCart = {
      orderAmount: 180,
      restaurant: ALL_CAMPUS_RESTAURANTS_LABEL,
      estimatedDeliveryCharge: 25,
    }
    const bestCoupon = findBestCoupon(
      DEMO_COUPONS.map((c) => evaluateCoupon(c, demoCart)),
      demoCart,
    )

    const tips: string[] = []
    if (topCategory && topCategory.amount > 0) {
      tips.push(
        `Your top expense category is ${topCategory.category} (₹${topCategory.amount.toLocaleString('en-IN')}). Swapping 2–3 orders to meals under ₹130 can stretch your remaining ₹${Math.max(0, metrics.remainingBudget).toLocaleString('en-IN')} budget.`,
      )
    }
    if (metrics.status === 'healthy') {
      tips.push(
        `You are currently at ${metrics.utilisationPercent}% of your monthly budget—keep aiming for ₹${metrics.dailySafeSpend}/day.`,
      )
    } else {
      tips.push(
        `You have used ${metrics.utilisationPercent}% of your budget, so prioritising dishes under ₹120 will help protect your remaining balance.`,
      )
    }
    if (bestCoupon) {
      tips.push(
        `For orders around ₹180, demonstration coupon ${bestCoupon.evaluation.coupon.code} (min. ₹${bestCoupon.evaluation.coupon.minOrderValue}) offers ₹${bestCoupon.evaluation.actualSavings} in potential savings.`,
      )
    }

    return {
      message: buildMessage({
        intent: 'savings_recommendations',
        content: tips.join(' '),
        foodItems: affordablePicks,
        actionLink: { label: 'Compare Meal Values', to: ROUTES.COMPARE },
      }),
      nextContext: {
        lastIntent: 'food_discovery',
        lastFoodItems: affordablePicks,
        lastFoodFilters: { maxPrice: 130, dietary: 'All' },
      },
    }
  }

  return {
    message: buildMessage({
      intent: 'unsupported',
      content:
        'I can only assist with Swiggy Campus Saver topics: finding affordable demonstration meals, checking your budget and daily safe spend, optimising demonstration coupons, and analysing your recorded food expenses.',
    }),
    nextContext: { ...context, lastIntent: 'unsupported' },
  }
}
