import type { AppRoutePath } from '../constants/routes'
import type { CuisineType, DietaryPreference, FoodDiscoveryItem } from './food'

export type AssistantIntent =
  | 'food_discovery'
  | 'budget_guidance'
  | 'coupon_optimisation'
  | 'spending_analysis'
  | 'savings_recommendations'
  | 'greeting'
  | 'unsupported'

export type AssistantMessageRole = 'user' | 'assistant'

export interface AssistantActionLink {
  label: string
  to: AppRoutePath
}

export interface AssistantCouponSummary {
  id: string
  couponName: string
  code: string
  discountLabel: string
  actualSavings: number
  minOrderValue: number
  reason: string
  isBest: boolean
}

export interface AssistantFoodFilterState {
  maxPrice?: number
  dietary?: DietaryPreference
  cuisine?: CuisineType
}

export interface AssistantConversationContext {
  lastIntent: AssistantIntent | null
  lastFoodItems: FoodDiscoveryItem[]
  lastFoodFilters: AssistantFoodFilterState
}

export interface AssistantMessage {
  id: string
  role: AssistantMessageRole
  content: string
  timestamp: string
  intent?: AssistantIntent
  dataSource?: string
  isDemo?: boolean
  usedLlm?: boolean
  foodItems?: FoodDiscoveryItem[]
  couponRecommendations?: AssistantCouponSummary[]
  actionLink?: AssistantActionLink
}

export interface AssistantServiceRequest {
  query: string
  context: AssistantConversationContext
}

export interface AssistantServiceResponse {
  message: AssistantMessage
  nextContext: AssistantConversationContext
}
