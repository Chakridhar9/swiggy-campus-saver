import type {
  BackendPreferencesUpsertPayload,
  BackendProfileStatusResponse,
  BackendProfileUpsertPayload,
  BackendStudentProfile,
  BackendUserPreferences,
} from '../../types/auth'
import { apiClient } from '../api'

export async function getProfileApi(): Promise<BackendProfileStatusResponse> {
  const { data } = await apiClient.get<BackendProfileStatusResponse>(
    '/api/v1/profile/me',
  )
  return data
}

export async function upsertProfileApi(
  payload: BackendProfileUpsertPayload,
): Promise<BackendStudentProfile> {
  const { data } = await apiClient.put<BackendStudentProfile>(
    '/api/v1/profile/me',
    payload,
  )
  return data
}

export async function getPreferencesApi(): Promise<BackendUserPreferences> {
  const { data } = await apiClient.get<BackendUserPreferences>(
    '/api/v1/preferences/me',
  )
  return data
}

export async function upsertPreferencesApi(
  payload: BackendPreferencesUpsertPayload,
): Promise<BackendUserPreferences> {
  const { data } = await apiClient.put<BackendUserPreferences>(
    '/api/v1/preferences/me',
    payload,
  )
  return data
}
