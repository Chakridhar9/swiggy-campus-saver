import { EXPENSE_CATEGORIES } from '../constants/budgetDemoData'
import { CUISINE_OPTIONS, DIETARY_OPTIONS } from '../constants/foodDiscoveryData'
import {
  DEFAULT_FOOD_PREFERENCES,
  DEFAULT_STUDENT_PROFILE,
} from '../constants/profileDemoData'
import type { StudentFoodPreferences, StudentProfile } from '../types/profile'

const PROFILE_STORAGE_KEY = 'swiggy_campus_saver_profile_v1'
const FOOD_PREFS_STORAGE_KEY = 'swiggy_campus_saver_food_prefs_v1'
const PROFILE_UPDATED_EVENT = 'swiggy_campus_saver_profile_updated'

function isValidProfile(value: unknown): value is StudentProfile {
  if (!value || typeof value !== 'object') return false
  const p = value as Record<string, unknown>
  return (
    typeof p.fullName === 'string' &&
    p.fullName.trim().length > 0 &&
    typeof p.email === 'string' &&
    typeof p.phone === 'string' &&
    typeof p.college === 'string' &&
    typeof p.course === 'string' &&
    typeof p.academicYear === 'string' &&
    (p.avatarDataUrl === null || typeof p.avatarDataUrl === 'string') &&
    typeof p.isDemoAccount === 'boolean'
  )
}

function isValidFoodPrefs(value: unknown): value is StudentFoodPreferences {
  if (!value || typeof value !== 'object') return false
  const f = value as Record<string, unknown>
  return (
    typeof f.preferredCategory === 'string' &&
    EXPENSE_CATEGORIES.includes(
      f.preferredCategory as StudentFoodPreferences['preferredCategory'],
    ) &&
    typeof f.dietary === 'string' &&
    DIETARY_OPTIONS.includes(
      f.dietary as StudentFoodPreferences['dietary'],
    ) &&
    Array.isArray(f.favouriteCuisines) &&
    f.favouriteCuisines.every((c) => CUISINE_OPTIONS.includes(c)) &&
    typeof f.preferredMaxPrice === 'number' &&
    Number.isFinite(f.preferredMaxPrice) &&
    f.preferredMaxPrice > 0 &&
    typeof f.preferredMaxDeliveryMinutes === 'number' &&
    Number.isFinite(f.preferredMaxDeliveryMinutes) &&
    f.preferredMaxDeliveryMinutes > 0
  )
}

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return DEFAULT_STUDENT_PROFILE
    const parsed: unknown = JSON.parse(raw)
    return isValidProfile(parsed) ? parsed : DEFAULT_STUDENT_PROFILE
  } catch {
    return DEFAULT_STUDENT_PROFILE
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT))
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

export function subscribeToProfileUpdates(onUpdate: () => void): () => void {
  function handleCustom() {
    onUpdate()
  }

  function handleStorage(event: StorageEvent) {
    if (event.key === PROFILE_STORAGE_KEY || event.key === null) {
      onUpdate()
    }
  }

  window.addEventListener(PROFILE_UPDATED_EVENT, handleCustom)
  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener(PROFILE_UPDATED_EVENT, handleCustom)
    window.removeEventListener('storage', handleStorage)
  }
}

export function loadFoodPreferences(): StudentFoodPreferences {
  try {
    const raw = localStorage.getItem(FOOD_PREFS_STORAGE_KEY)
    if (!raw) return DEFAULT_FOOD_PREFERENCES
    const parsed: unknown = JSON.parse(raw)
    return isValidFoodPrefs(parsed) ? parsed : DEFAULT_FOOD_PREFERENCES
  } catch {
    return DEFAULT_FOOD_PREFERENCES
  }
}

export function saveFoodPreferences(prefs: StudentFoodPreferences): void {
  try {
    localStorage.setItem(FOOD_PREFS_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage errors
  }
}

export function resetProfileStorage(): {
  profile: StudentProfile
  preferences: StudentFoodPreferences
} {
  saveStudentProfile(DEFAULT_STUDENT_PROFILE)
  saveFoodPreferences(DEFAULT_FOOD_PREFERENCES)
  return {
    profile: DEFAULT_STUDENT_PROFILE,
    preferences: DEFAULT_FOOD_PREFERENCES,
  }
}
