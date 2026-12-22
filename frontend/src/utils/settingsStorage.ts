import { DEFAULT_APP_SETTINGS } from '../constants/profileDemoData'
import type { AppSettingsData, AppearanceTheme } from '../types/settings'
import { resetBudgetSettingsToDefault, saveExpenses } from './budgetStorage'
import { DEMO_EXPENSES } from '../constants/budgetDemoData'
import { resetProfileStorage } from './profileStorage'

const SETTINGS_STORAGE_KEY = 'swiggy_campus_saver_settings_v1'

const KNOWN_LOCAL_KEYS = [
  SETTINGS_STORAGE_KEY,
  'swiggy_campus_saver_profile_v1',
  'swiggy_campus_saver_food_prefs_v1',
  'swiggy_campus_saver_budget_settings_v1',
  'swiggy_campus_saver_expenses_v1',
]

const KNOWN_SESSION_KEYS = [
  'swiggy_campus_saver_compared_ids',
  'swiggy_campus_saver_assistant_session_v1',
]

function isValidSettings(value: unknown): value is AppSettingsData {
  if (!value || typeof value !== 'object') return false
  const s = value as Record<string, unknown>
  if (s.appearance !== 'light' && s.appearance !== 'dark') return false
  if (!s.notifications || typeof s.notifications !== 'object') return false
  const n = s.notifications as Record<string, unknown>
  return (
    typeof n.budgetAlerts === 'boolean' &&
    typeof n.couponAlerts === 'boolean' &&
    typeof n.spendingSummaries === 'boolean' &&
    typeof n.foodRecommendations === 'boolean' &&
    typeof n.generalNotifications === 'boolean'
  )
}

export function applyThemePreference(theme: AppearanceTheme): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export function loadAppSettings(): AppSettingsData {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_APP_SETTINGS
    const parsed: unknown = JSON.parse(raw)
    return isValidSettings(parsed) ? parsed : DEFAULT_APP_SETTINGS
  } catch {
    return DEFAULT_APP_SETTINGS
  }
}

export function saveAppSettings(settings: AppSettingsData): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    applyThemePreference(settings.appearance)
  } catch {
    // Ignore storage errors
  }
}

export function resetAllDemoData(): AppSettingsData {
  resetProfileStorage()
  resetBudgetSettingsToDefault()
  saveExpenses(DEMO_EXPENSES)
  saveAppSettings(DEFAULT_APP_SETTINGS)
  return DEFAULT_APP_SETTINGS
}

export function clearAppLocalData(): void {
  try {
    for (const key of KNOWN_LOCAL_KEYS) {
      localStorage.removeItem(key)
    }
    for (const key of KNOWN_SESSION_KEYS) {
      sessionStorage.removeItem(key)
    }
    applyThemePreference('light')
    window.dispatchEvent(new CustomEvent('swiggy_campus_saver_profile_updated'))
    window.dispatchEvent(new CustomEvent('swiggy_campus_saver_expenses_updated'))
  } catch {
    // Ignore storage errors
  }
}
