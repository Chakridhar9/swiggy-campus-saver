import type {
  AffordabilityStatus,
  BudgetPreset,
  CuisineType,
  DietaryPreference,
  FoodDiscoveryItem,
  SortOption,
} from '../types/food'

export interface FoodFilterParams {
  searchQuery: string
  budgetPreset: BudgetPreset
  customMinPrice: number
  customMaxPrice: number
  dietary: DietaryPreference
  selectedCuisines: CuisineType[]
  sortBy: SortOption
}

export function getAffordabilityStatus(
  price: number,
  dailyBudgetLimit: number,
): AffordabilityStatus {
  if (price <= dailyBudgetLimit) {
    return 'Within Budget'
  }
  if (price <= Math.round(dailyBudgetLimit * 1.25)) {
    return 'Near Budget Limit'
  }
  return 'Over Budget'
}

function getValueScore(item: FoodDiscoveryItem): number {
  return (item.rating * 100) / Math.max(item.price, 1)
}

export function filterAndSortFoodItems(
  items: FoodDiscoveryItem[],
  params: FoodFilterParams,
): FoodDiscoveryItem[] {
  const normalizedQuery = params.searchQuery.trim().toLowerCase()

  const filtered = items.filter((item) => {
    if (normalizedQuery) {
      const matchesQuery =
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.restaurant.toLowerCase().includes(normalizedQuery) ||
        item.cuisine.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      if (!matchesQuery) return false
    }

    if (params.dietary !== 'All' && item.dietary !== params.dietary) {
      return false
    }

    if (
      params.selectedCuisines.length > 0 &&
      !params.selectedCuisines.includes(item.cuisine)
    ) {
      return false
    }

    switch (params.budgetPreset) {
      case '100':
        if (item.price > 100) return false
        break
      case '150':
        if (item.price > 150) return false
        break
      case '200':
        if (item.price > 200) return false
        break
      case '300':
        if (item.price > 300) return false
        break
      case 'custom': {
        const min = Number.isFinite(params.customMinPrice)
          ? params.customMinPrice
          : 0
        const max = Number.isFinite(params.customMaxPrice)
          ? params.customMaxPrice
          : Infinity
        if (item.price < min || item.price > max) return false
        break
      }
      case 'all':
      default:
        break
    }

    return true
  })

  return [...filtered].sort((a, b) => {
    switch (params.sortBy) {
      case 'lowest-price':
        return a.price - b.price
      case 'highest-rated':
        return b.rating - a.rating
      case 'fastest-delivery':
        return a.deliveryMinutes - b.deliveryMinutes
      case 'best-value':
      default:
        return getValueScore(b) - getValueScore(a)
    }
  })
}
