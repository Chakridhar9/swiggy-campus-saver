import type { StudentFoodPreferences, StudentProfile } from '../types/profile'
import type { AppSettingsData } from '../types/settings'

export const ACADEMIC_YEAR_OPTIONS: string[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
]

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  fullName: 'Campus Student',
  email: 'student@campus-demo.edu',
  phone: '',
  college: 'Demo Campus University',
  course: 'B.Tech Computer Science',
  academicYear: '3rd Year',
  avatarDataUrl: null,
  isDemoAccount: true,
}

export const DEFAULT_FOOD_PREFERENCES: StudentFoodPreferences = {
  preferredCategory: 'Lunch',
  dietary: 'All',
  favouriteCuisines: ['Indian', 'South Indian'],
  preferredMaxPrice: 150,
  preferredMaxDeliveryMinutes: 30,
}

export const DEFAULT_APP_SETTINGS: AppSettingsData = {
  notifications: {
    budgetAlerts: true,
    couponAlerts: true,
    spendingSummaries: true,
    foodRecommendations: true,
    generalNotifications: true,
  },
  appearance: 'light',
}
