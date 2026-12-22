import { CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AccountManagement } from '../../components/settings/AccountManagement'
import { AccountSettings } from '../../components/settings/AccountSettings'
import { AppearanceSettings } from '../../components/settings/AppearanceSettings'
import { FoodPreferencesSettings } from '../../components/settings/FoodPreferencesSettings'
import { NotificationSettings } from '../../components/settings/NotificationSettings'
import { PrivacySettings } from '../../components/settings/PrivacySettings'
import { DEFAULT_FOOD_PREFERENCES } from '../../constants/profileDemoData'
import { ROUTES } from '../../constants/routes'
import { useAuth } from '../../contexts/AuthContext'
import { upsertPreferencesApi } from '../../services/modules/profileService'
import type { StudentFoodPreferences } from '../../types/profile'
import type {
  AppSettingsData,
  AppearanceTheme,
  NotificationPreferences,
} from '../../types/settings'
import {
  mapBackendPrefsToFrontend,
  mapFrontendDietaryToBackend,
} from '../../utils/preferenceMapper'
import {
  clearAppLocalData,
  loadAppSettings,
  resetAllDemoData,
  saveAppSettings,
} from '../../utils/settingsStorage'

export function SettingsPage() {
  const { user, preferences: backendPreferences, setPreferencesState, logout } =
    useAuth()
  const navigate = useNavigate()
  const [settings, setSettings] = useState<AppSettingsData>(loadAppSettings)
  const [feedback, setFeedback] = useState<string | null>(null)

  const mappedPreferences: StudentFoodPreferences = useMemo(
    () =>
      backendPreferences
        ? mapBackendPrefsToFrontend(backendPreferences)
        : DEFAULT_FOOD_PREFERENCES,
    [backendPreferences],
  )

  function showFeedback(message: string) {
    setFeedback(message)
    setTimeout(() => setFeedback(null), 2500)
  }

  function handleToggleNotification(key: keyof NotificationPreferences) {
    setSettings((prev) => {
      const next: AppSettingsData = {
        ...prev,
        notifications: {
          ...prev.notifications,
          [key]: !prev.notifications[key],
        },
      }
      saveAppSettings(next)
      return next
    })
    showFeedback('Notification preferences updated.')
  }

  function handleChangeTheme(appearance: AppearanceTheme) {
    setSettings((prev) => {
      const next: AppSettingsData = { ...prev, appearance }
      saveAppSettings(next)
      return next
    })
    showFeedback(
      `Switched to ${appearance === 'dark' ? 'Dark' : 'Light'} Mode.`,
    )
  }

  async function handleSaveFoodPreferences(nextPrefs: StudentFoodPreferences) {
    const saved = await upsertPreferencesApi({
      dietary_preference: mapFrontendDietaryToBackend(nextPrefs.dietary),
      favorite_cuisines: nextPrefs.favouriteCuisines,
      preferred_meal_categories: [nextPrefs.preferredCategory],
      max_meal_price: nextPrefs.preferredMaxPrice,
      max_delivery_time: nextPrefs.preferredMaxDeliveryMinutes,
    })
    setPreferencesState(saved)
  }

  function handleResetDemoData() {
    const defaultSettings = resetAllDemoData()
    setSettings(defaultSettings)
    showFeedback('Local demonstration data restored to defaults.')
  }

  function handleClearLocalData() {
    clearAppLocalData()
    setSettings(loadAppSettings())
    showFeedback('Local Swiggy Campus Saver demo data cleared.')
  }

  async function handleLogout() {
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  if (!user) return null

  return (
    <div className="space-y-6 pb-8">
      <section className="rounded-2xl border border-brand-charcoal/10 bg-brand-white p-5 shadow-xs sm:p-6">
        <h1 className="text-xl font-bold tracking-tight text-brand-charcoal sm:text-2xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-brand-charcoal/70">
          Manage your authenticated account, food preferences, notifications,
          appearance, and local privacy controls.
        </p>
      </section>

      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-brand-success/30 bg-brand-success/10 px-4 py-3 text-xs font-semibold text-brand-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <AccountSettings user={user} />

      <NotificationSettings
        notifications={settings.notifications}
        onToggle={handleToggleNotification}
      />

      <FoodPreferencesSettings
        key={`${mappedPreferences.dietary}-${mappedPreferences.preferredMaxPrice}-${mappedPreferences.preferredCategory}`}
        preferences={mappedPreferences}
        onSave={handleSaveFoodPreferences}
      />

      <AppearanceSettings
        appearance={settings.appearance}
        onChangeTheme={handleChangeTheme}
      />

      <PrivacySettings />

      <AccountManagement
        onResetDemoData={handleResetDemoData}
        onClearLocalData={handleClearLocalData}
        onLogout={handleLogout}
      />
    </div>
  )
}
