import type {
  DishSearchResponseApi,
  FoodRecommendationsResponseApi,
  RestaurantMenuResponseApi,
  RestaurantSearchResponseApi,
} from '../../types/foodApi'
import { apiClient } from '../api'

export interface LocationQueryParams {
  latitude?: number
  longitude?: number
  address_id?: string
}

export interface RestaurantSearchParams extends LocationQueryParams {
  query?: string
  next_offset?: string
}

export interface RestaurantMenuParams extends LocationQueryParams {
  next_offset?: string
}

export interface DishSearchParams extends LocationQueryParams {
  query?: string
  restaurant_id?: string
  next_offset?: string
}

export interface FoodRecommendationsParams extends LocationQueryParams {
  query?: string
  max_meal_price?: number
  dietary_preference?: string
  cuisine?: string
}

export async function searchRestaurantsApi(
  params: RestaurantSearchParams,
  signal?: AbortSignal,
): Promise<RestaurantSearchResponseApi> {
  const { data } = await apiClient.get<RestaurantSearchResponseApi>(
    '/api/v1/food/restaurants/search',
    { params, signal },
  )
  return data
}

export async function getRestaurantMenuApi(
  restaurantId: string,
  params: RestaurantMenuParams = {},
  signal?: AbortSignal,
): Promise<RestaurantMenuResponseApi> {
  const { data } = await apiClient.get<RestaurantMenuResponseApi>(
    `/api/v1/food/restaurants/${encodeURIComponent(restaurantId)}/menu`,
    { params, signal },
  )
  return data
}

export async function searchDishesApi(
  params: DishSearchParams,
  signal?: AbortSignal,
): Promise<DishSearchResponseApi> {
  const { data } = await apiClient.get<DishSearchResponseApi>(
    '/api/v1/food/dishes/search',
    { params, signal },
  )
  return data
}

export async function getFoodRecommendationsApi(
  params: FoodRecommendationsParams = {},
  signal?: AbortSignal,
): Promise<FoodRecommendationsResponseApi> {
  const { data } = await apiClient.get<FoodRecommendationsResponseApi>(
    '/api/v1/food/discovery/recommendations',
    { params, signal },
  )
  return data
}
