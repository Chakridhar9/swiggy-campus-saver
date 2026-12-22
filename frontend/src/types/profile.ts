import type { ExpenseCategory } from './budget'
import type { CuisineType, DietaryPreference } from './food'

export interface StudentProfile {
  fullName: string
  email: string
  phone: string
  college: string
  course: string
  academicYear: string
  avatarDataUrl: string | null
  isDemoAccount: boolean
}

export interface StudentFoodPreferences {
  preferredCategory: ExpenseCategory
  dietary: DietaryPreference
  favouriteCuisines: CuisineType[]
  preferredMaxPrice: number
  preferredMaxDeliveryMinutes: number
}
