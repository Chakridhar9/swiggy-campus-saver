import { CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EditProfileModal } from '../../components/profile/EditProfileModal'
import { ProfileBudgetCard } from '../../components/profile/ProfileBudgetCard'
import { ProfileHeader } from '../../components/profile/ProfileHeader'
import { ProfileInformation } from '../../components/profile/ProfileInformation'
import { StudentPreferences } from '../../components/profile/StudentPreferences'
import { DEFAULT_FOOD_PREFERENCES } from '../../constants/profileDemoData'
import { useAuth } from '../../contexts/AuthContext'
import { useFinance } from '../../contexts/FinanceContext'
import {
  upsertPreferencesApi,
  upsertProfileApi,
} from '../../services/modules/profileService'
import type { BackendProfileUpsertPayload } from '../../types/auth'
import type { StudentFoodPreferences, StudentProfile } from '../../types/profile'
import { mapBackendBudgetToMetrics } from '../../utils/financeMappers'
import {
  mapBackendPrefsToFrontend,
  mapFrontendDietaryToBackend,
} from '../../utils/preferenceMapper'
import {
  loadStudentProfile,
  saveStudentProfile,
} from '../../utils/profileStorage'

export function ProfilePage() {
  const {
    user,
    profile: backendProfile,
    preferences: backendPreferences,
    setProfileState,
    setPreferencesState,
  } = useAuth()

  const [localProfile, setLocalProfile] = useState<StudentProfile>(
    loadStudentProfile,
  )
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const { budgetStatus } = useFinance()
  const budgetMetrics = useMemo(
    () => mapBackendBudgetToMetrics(budgetStatus?.budget ?? null),
    [budgetStatus],
  )

  const mappedPreferences: StudentFoodPreferences = useMemo(
    () =>
      backendPreferences
        ? mapBackendPrefsToFrontend(backendPreferences)
        : DEFAULT_FOOD_PREFERENCES,
    [backendPreferences],
  )

  function showSuccess(message: string) {
    setFeedback(message)
    setTimeout(() => setFeedback(null), 2500)
  }

  async function handleSaveProfile(payload: BackendProfileUpsertPayload) {
    const saved = await upsertProfileApi(payload)
    setProfileState(saved)
    showSuccess('Profile saved to PostgreSQL.')
  }

  function handleChangeAvatar(avatarDataUrl: string | null) {
    const updated = { ...localProfile, avatarDataUrl }
    setLocalProfile(updated)
    saveStudentProfile(updated)
    showSuccess(
      avatarDataUrl
        ? 'Local avatar updated.'
        : 'Local avatar removed.',
    )
  }

  async function handleSavePreferences(nextPrefs: StudentFoodPreferences) {
    const saved = await upsertPreferencesApi({
      dietary_preference: mapFrontendDietaryToBackend(nextPrefs.dietary),
      favorite_cuisines: nextPrefs.favouriteCuisines,
      preferred_meal_categories: [nextPrefs.preferredCategory],
      max_meal_price: nextPrefs.preferredMaxPrice,
      max_delivery_time: nextPrefs.preferredMaxDeliveryMinutes,
    })
    setPreferencesState(saved)
  }

  if (!user) return null

  const subtitle = backendProfile
    ? `${backendProfile.course} (${backendProfile.branch}) · ${backendProfile.academic_year} · ${backendProfile.college_name}`
    : user.email

  return (
    <div className="space-y-6 pb-8">
      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-brand-success/30 bg-brand-success/10 px-4 py-3 text-xs font-semibold text-brand-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      <ProfileHeader
        fullName={user.full_name}
        subtitle={subtitle}
        isEmailVerified={user.is_email_verified}
        avatarDataUrl={localProfile.avatarDataUrl}
        onEditClick={() => setIsEditOpen(true)}
        onChangeAvatar={handleChangeAvatar}
      />

      <ProfileInformation
        user={user}
        profile={backendProfile}
        onEditClick={() => setIsEditOpen(true)}
      />

      <ProfileBudgetCard metrics={budgetMetrics} />

      <StudentPreferences
        key={`${mappedPreferences.dietary}-${mappedPreferences.preferredMaxPrice}-${mappedPreferences.preferredCategory}`}
        preferences={mappedPreferences}
        onSave={handleSavePreferences}
      />

      {isEditOpen ? (
        <EditProfileModal
          key={backendProfile?.updated_at ?? 'new-profile'}
          profile={backendProfile}
          onClose={() => setIsEditOpen(false)}
          onSave={handleSaveProfile}
        />
      ) : null}
    </div>
  )
}
