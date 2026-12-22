export type FoodSourceMode = 'demo' | 'swiggy_mcp'

export interface RestaurantSummaryApi {
  restaurant_id: string
  name: string
  availability_status: string
  is_open: boolean
  rating: number | null
  distance: string | number | null
  delivery_time: string | number | null
  cost_for_two: string | number | null
  currency: string
  cuisines: string[]
}

export interface RestaurantSearchResponseApi {
  source: FoodSourceMode
  is_demo: boolean
  query: string
  items: RestaurantSummaryApi[]
  next_offset: string | number | null
  has_more: boolean
  notice: string | null
}

export interface MenuItemSummaryApi {
  dish_id: string
  name: string
  price: string | number | null
  currency: string
  description: string | null
  is_veg: boolean | null
  in_stock: boolean
  rating: number | null
  variants: Record<string, unknown>[]
  addons: Record<string, unknown>[]
}

export interface MenuCategorySummaryApi {
  category_id: string | null
  name: string
  items: MenuItemSummaryApi[]
}

export interface RestaurantMenuResponseApi {
  source: FoodSourceMode
  is_demo: boolean
  restaurant_id: string
  restaurant_name: string | null
  availability_status: string | null
  categories: MenuCategorySummaryApi[]
  next_offset: string | number | null
  has_more: boolean
  price_disclaimer: string
}

export interface DishSearchItemApi {
  dish_id: string
  name: string
  restaurant_id: string | null
  restaurant_name: string | null
  price: string | number | null
  currency: string
  description: string | null
  is_veg: boolean | null
  in_stock: boolean
  rating: number | null
  variants: Record<string, unknown>[]
  addons: Record<string, unknown>[]
}

export interface DishSearchResponseApi {
  source: FoodSourceMode
  is_demo: boolean
  query: string
  items: DishSearchItemApi[]
  next_offset: string | number | null
  has_more: boolean
  price_disclaimer: string
}

export interface AffordabilityRecommendationItemApi {
  item_id: string
  name: string
  restaurant_id: string
  restaurant_name: string
  availability_status: string
  cuisines: string[]
  is_veg: boolean | null
  item_price: string | number | null
  cost_for_two: string | number | null
  currency: string
  rating: number | null
  delivery_time: string | number | null
  affordability_status: 'affordable' | 'over_budget' | 'unknown'
  score: number
  reasons: string[]
}

export interface FoodRecommendationsResponseApi {
  source: FoodSourceMode
  is_demo: boolean
  applied_max_meal_price: string | number | null
  applied_dietary_preference: string
  applied_cuisines: string[]
  items: AffordabilityRecommendationItemApi[]
  message: string
  price_disclaimer: string
}

export interface ComparedMealItem {
  id: string
  name: string
  restaurantId: string | null
  restaurantName: string
  cuisines: string[]
  dietaryLabel: string
  price: number | null
  costForTwo: number | null
  currency: string
  rating: number | null
  deliveryTime: string | number | null
  distance: string | number | null
  availabilityStatus: string
  source: FoodSourceMode
  isDemo: boolean
}
