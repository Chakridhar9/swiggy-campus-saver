import type {
  AssistantConversationContext,
  AssistantIntent,
} from '../types/assistant'
import type { CuisineType, DietaryPreference } from '../types/food'

export interface ParsedAssistantQuery {
  intent: AssistantIntent
  maxPrice?: number
  dietary?: DietaryPreference
  cuisine?: CuisineType
  isFollowUp: boolean
  wantsCheapest: boolean
  wantsFastest: boolean
  wantsHighestRated: boolean
  requestedCategory?: string
}

const CUISINE_KEYWORDS: { keyword: string; cuisine: CuisineType }[] = [
  { keyword: 'south indian', cuisine: 'South Indian' },
  { keyword: 'north indian', cuisine: 'North Indian' },
  { keyword: 'fast food', cuisine: 'Fast Food' },
  { keyword: 'biryani', cuisine: 'Biryani' },
  { keyword: 'chinese', cuisine: 'Chinese' },
  { keyword: 'indian', cuisine: 'Indian' },
]

export function parseAssistantQuery(
  rawQuery: string,
  context: AssistantConversationContext,
): ParsedAssistantQuery {
  const q = rawQuery.trim().toLowerCase()

  const priceMatch =
    q.match(/(?:under|below|less than|within|max)\s*₹?\s*(\d+)/i) ??
    q.match(/₹\s*(\d+)/i)
  const maxPrice = priceMatch ? Number(priceMatch[1]) : undefined

  let dietary: DietaryPreference | undefined
  if (/\bvegan\b/i.test(q)) {
    dietary = 'Vegan'
  } else if (/\bnon[-\s]?veg(etarian)?\b|\bchicken\b|\bmeat\b/i.test(q)) {
    dietary = 'Non-vegetarian'
  } else if (/\bveg(etarian)?\b/i.test(q)) {
    dietary = 'Vegetarian'
  }

  let cuisine: CuisineType | undefined
  for (const entry of CUISINE_KEYWORDS) {
    if (q.includes(entry.keyword)) {
      cuisine = entry.cuisine
      break
    }
  }

  const wantsCheapest = /\bcheapest\b|\blowest price\b|\bmost affordable\b/i.test(
    q,
  )
  const wantsFastest = /\bfastest\b|\bquickest\b/i.test(q)
  const wantsHighestRated = /\bhighest rated\b|\bbest rated\b|\btop rated\b/i.test(
    q,
  )

  const hasPreviousFood =
    context.lastIntent === 'food_discovery' && context.lastFoodItems.length > 0

  const isFoodFollowUp =
    hasPreviousFood &&
    (wantsCheapest ||
      wantsFastest ||
      wantsHighestRated ||
      /\bonly\b/i.test(q) ||
      Boolean(dietary && !/\bspend|budget|expense\b/i.test(q)) ||
      (maxPrice !== undefined && !/\bbudget|coupon|order\b/i.test(q)))

  if (
    /^(hi|hello|hey|good morning|good afternoon|good evening)\b[!.\s]*$/i.test(q)
  ) {
    return {
      intent: 'greeting',
      isFollowUp: false,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  if (
    /\bcoupon|offer|promo|discount|code\b/i.test(q) &&
    !/\breduce\b|\bways to save\b/i.test(q)
  ) {
    return {
      intent: 'coupon_optimisation',
      maxPrice,
      isFollowUp: false,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  if (
    /\banalyse|analyze|spending|spent on|which category|highest category|weekly spending|expenses this month\b/i.test(
      q,
    ) &&
    !/\breduce|save money|ways to\b/i.test(q)
  ) {
    let requestedCategory: string | undefined
    for (const cat of [
      'breakfast',
      'lunch',
      'dinner',
      'snacks',
      'beverages',
      'other',
    ]) {
      if (q.includes(cat)) {
        requestedCategory = cat.charAt(0).toUpperCase() + cat.slice(1)
        break
      }
    }

    return {
      intent: 'spending_analysis',
      requestedCategory,
      isFollowUp: false,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  if (
    /\bsave money|reduce|cheaper food|cheaper alternatives|ways to save|cut down|savings tips\b/i.test(
      q,
    )
  ) {
    return {
      intent: 'savings_recommendations',
      isFollowUp: false,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  if (
    /\bbudget|safely spend|safe spend|remaining|exceeding|how much can i spend|daily target|how much have i spent\b/i.test(
      q,
    )
  ) {
    return {
      intent: 'budget_guidance',
      isFollowUp: false,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  if (
    isFoodFollowUp ||
    /\bfood|meal|meals|lunch|dinner|breakfast|snack|eat|dish|dishes|biryani|dosa|noodles|rice bowl|thali|vegetarian|vegan|chicken|high[-\s]?rated\b/i.test(
      q,
    )
  ) {
    return {
      intent: 'food_discovery',
      maxPrice,
      dietary,
      cuisine,
      isFollowUp: isFoodFollowUp,
      wantsCheapest,
      wantsFastest,
      wantsHighestRated,
    }
  }

  return {
    intent: 'unsupported',
    isFollowUp: false,
    wantsCheapest,
    wantsFastest,
    wantsHighestRated,
  }
}
