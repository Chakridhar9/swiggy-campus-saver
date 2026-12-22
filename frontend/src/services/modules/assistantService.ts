import { ROUTES, type AppRoutePath } from '../../constants/routes'
import type {
  AssistantConversationContext,
  AssistantCouponSummary,
  AssistantIntent,
  AssistantMessage,
} from '../../types/assistant'
import type { CuisineType, FoodDiscoveryItem } from '../../types/food'
import { toAmount } from '../../types/financeApi'
import { apiClient } from '../api'

interface AssistantFoodItemApi {
  dish_id: string | null
  name: string
  restaurant_id: string
  restaurant_name: string
  price: string | number | null
  rating: number | null
  delivery_time: string | number | null
  availability_status: string
  affordability_status: string
  is_demo: boolean
  source: string
}

interface AssistantCouponItemApi {
  coupon_code: string
  title: string | null
  actual_discount: string | number
  final_subtotal_after_discount: string | number
  reason: string
  is_best: boolean
  source: string
}

export interface AssistantChatResponseApi {
  message: string
  intent: string
  data_source: string
  supporting_data: Record<string, unknown>
  suggestions: string[]
  is_demo: boolean
  used_llm: boolean
  food_recommendations: AssistantFoodItemApi[]
  coupon_recommendations: AssistantCouponItemApi[]
  action_route: string | null
}

function mapActionLink(route: string | null): AssistantMessage['actionLink'] {
  switch (route) {
    case ROUTES.DISCOVER:
      return { label: 'Open Food Discovery', to: ROUTES.DISCOVER }
    case ROUTES.COUPONS:
      return { label: 'Open Smart Coupons', to: ROUTES.COUPONS }
    case ROUTES.BUDGET:
      return { label: 'Open My Budget', to: ROUTES.BUDGET }
    case ROUTES.INSIGHTS:
      return { label: 'Open Savings Insights', to: ROUTES.INSIGHTS }
    default:
      return undefined
  }
}

function mapIntent(intent: string): AssistantIntent {
  if (
    intent === 'food_discovery' ||
    intent === 'budget_guidance' ||
    intent === 'coupon_optimisation' ||
    intent === 'greeting' ||
    intent === 'unsupported'
  ) {
    return intent
  }
  if (intent === 'expense_insights') return 'spending_analysis'
  if (intent === 'budget_recommendations') return 'savings_recommendations'
  return 'unsupported'
}

export async function sendAssistantChatApi(params: {
  query: string
  history: AssistantMessage[]
  context: AssistantConversationContext
  signal?: AbortSignal
}): Promise<{
  message: AssistantMessage
  nextContext: AssistantConversationContext
  suggestions: string[]
}> {
  const recentHistory = params.history
    .filter((m) => m.id !== 'assistant-welcome')
    .slice(-8)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, 1000),
    }))

  const { data } = await apiClient.post<AssistantChatResponseApi>(
    '/api/v1/assistant/chat',
    {
      message: params.query,
      history: recentHistory,
    },
    { signal: params.signal },
  )

  const mappedFood: FoodDiscoveryItem[] = data.food_recommendations.map(
    (item, index) => {
      const numericPrice = item.price !== null ? toAmount(item.price) : 0
      const deliveryLabel =
        item.delivery_time === null || item.delivery_time === ''
          ? 'ETA unavailable'
          : typeof item.delivery_time === 'number'
            ? `${item.delivery_time} mins`
            : item.delivery_time
      return {
        id: item.dish_id ?? `${item.restaurant_id}-${index}`,
        name: item.name,
        restaurant: item.restaurant_name,
        cuisine: 'Indian' as CuisineType,
        category: item.availability_status,
        dietary: 'Vegetarian',
        price: numericPrice,
        rating: item.rating ?? 0,
        deliveryMinutes:
          typeof item.delivery_time === 'number' ? item.delivery_time : 25,
        deliveryTimeLabel: deliveryLabel,
        imageUrl: '',
        isBudgetFriendly: item.affordability_status === 'AFFORDABLE',
        description: '',
        servingInfo: '',
      }
    },
  )

  const mappedCoupons: AssistantCouponSummary[] =
    data.coupon_recommendations.map((c) => ({
      id: c.coupon_code,
      couponName: c.title ?? c.coupon_code,
      code: c.coupon_code,
      discountLabel: c.reason,
      actualSavings: toAmount(c.actual_discount),
      minOrderValue: 0,
      reason: c.reason,
      isBest: c.is_best,
    }))

  const assistantMessage: AssistantMessage = {
    id: `assistant-${Date.now()}`,
    role: 'assistant',
    content: data.message,
    timestamp: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
    intent: mapIntent(data.intent),
    dataSource: data.data_source,
    isDemo: data.is_demo,
    usedLlm: data.used_llm,
    foodItems: mappedFood.length > 0 ? mappedFood : undefined,
    couponRecommendations:
      mappedCoupons.length > 0 ? mappedCoupons : undefined,
    actionLink: mapActionLink(data.action_route as AppRoutePath | null),
  }

  return {
    message: assistantMessage,
    nextContext: {
      ...params.context,
      lastIntent: assistantMessage.intent ?? null,
      lastFoodItems: mappedFood.length > 0 ? mappedFood : params.context.lastFoodItems,
    },
    suggestions: data.suggestions,
  }
}
