export type DietaryPreference = 'All' | 'Vegetarian' | 'Non-vegetarian' | 'Vegan'

export type CuisineType =
  | 'Indian'
  | 'Chinese'
  | 'South Indian'
  | 'North Indian'
  | 'Fast Food'
  | 'Biryani'

export type SortOption =
  | 'best-value'
  | 'lowest-price'
  | 'highest-rated'
  | 'fastest-delivery'

export type BudgetPreset = 'all' | '100' | '150' | '200' | '300' | 'custom'

export type AffordabilityStatus =
  | 'Within Budget'
  | 'Near Budget Limit'
  | 'Over Budget'

export interface FoodDiscoveryItem {
  id: string
  name: string
  restaurant: string
  cuisine: CuisineType
  category: string
  dietary: Exclude<DietaryPreference, 'All'>
  price: number
  rating: number
  deliveryMinutes: number
  deliveryTimeLabel: string
  imageUrl: string
  isBudgetFriendly: boolean
  description: string
  servingInfo: string
}
