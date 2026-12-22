import type { StudentFoodPreferences } from '../../types/profile'
import { StudentPreferences } from '../profile/StudentPreferences'

interface FoodPreferencesSettingsProps {
  preferences: StudentFoodPreferences
  onSave: (nextPrefs: StudentFoodPreferences) => Promise<void> | void
}

export function FoodPreferencesSettings({
  preferences,
  onSave,
}: FoodPreferencesSettingsProps) {
  return (
    <StudentPreferences
      preferences={preferences}
      onSave={onSave}
      title="Food & Discovery Preferences"
    />
  )
}
