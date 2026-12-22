import { EXPENSE_CATEGORIES } from '../constants/budgetDemoData'
import { CUISINE_OPTIONS } from '../constants/foodDiscoveryData'
import type { BackendUserPreferences } from '../types/auth'
import type { ExpenseCategory } from '../types/budget'
import type { CuisineType, DietaryPreference } from '../types/food'
import type { StudentFoodPreferences } from '../types/profile'

export function mapBackendDietaryToFrontend(
  value: string,
): DietaryPreference {
  const lower = value.trim().toLowerCase()
  if (lower === 'vegetarian') return 'Vegetarian'
  if (lower === 'non-vegetarian' || lower === 'non vegetarian') {
    return 'Non-vegetarian'
  }
  if (lower === 'vegan') return 'Vegan'
  return 'All'
}

export function mapFrontendDietaryToBackend(value: DietaryPreference): string {
  if (value === 'All') return 'No Preference'
  if (value === 'Non-vegetarian') return 'Non-Vegetarian'
  return value
}

export function mapBackendPrefsToFrontend(
  backend: BackendUserPreferences,
): StudentFoodPreferences {
  const firstCat = backend.preferred_meal_categories.find((cat) =>
    EXPENSE_CATEGORIES.includes(cat as ExpenseCategory),
  ) as ExpenseCategory | undefined

  const cuisines = backend.favorite_cuisines.filter((c) =>
    CUISINE_OPTIONS.includes(c as CuisineType),
  ) as CuisineType[]

  const parsedPrice =
    backend.max_meal_price !== null ? Number(backend.max_meal_price) : 150

  return {
    preferredCategory: firstCat ?? 'Lunch',
    dietary: mapBackendDietaryToFrontend(backend.dietary_preference),
    favouriteCuisines: cuisines,
    preferredMaxPrice:
      Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 150,
    preferredMaxDeliveryMinutes:
      backend.max_delivery_time && backend.max_delivery_time > 0
        ? backend.max_delivery_time
        : 30,
  }
}
