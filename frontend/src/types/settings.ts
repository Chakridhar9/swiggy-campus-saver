export type AppearanceTheme = 'light' | 'dark'

export interface NotificationPreferences {
  budgetAlerts: boolean
  couponAlerts: boolean
  spendingSummaries: boolean
  foodRecommendations: boolean
  generalNotifications: boolean
}

export interface AppSettingsData {
  notifications: NotificationPreferences
  appearance: AppearanceTheme
}
