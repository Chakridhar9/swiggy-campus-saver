import type {
  BackendBudget,
  BackendBudgetStatusResponse,
  BackendBudgetUpsertPayload,
} from '../../types/financeApi'
import { apiClient } from '../api'

export async function getMyBudgetApi(): Promise<BackendBudgetStatusResponse> {
  const { data } = await apiClient.get<BackendBudgetStatusResponse>(
    '/api/v1/budget/me',
  )
  return data
}

export async function upsertMyBudgetApi(
  payload: BackendBudgetUpsertPayload,
): Promise<BackendBudget> {
  const { data } = await apiClient.put<BackendBudget>(
    '/api/v1/budget/me',
    payload,
  )
  return data
}
