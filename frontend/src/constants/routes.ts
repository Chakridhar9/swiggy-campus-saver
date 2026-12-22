export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ONBOARDING: '/onboarding',
  DASHBOARD: '/dashboard',
  DISCOVER: '/discover',
  COMPARE: '/compare',
  COUPONS: '/coupons',
  ASSISTANT: '/assistant',
  BUDGET: '/budget',
  HISTORY: '/history',
  INSIGHTS: '/insights',
  PROFILE: '/profile',
  SETTINGS: '/settings',
} as const

export type AppRoutePath = (typeof ROUTES)[keyof typeof ROUTES]
