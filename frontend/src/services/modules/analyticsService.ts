import type {
  AnalyticsPeriod,
  BackendSpendingAnalytics,
} from '../../types/financeApi'
import { apiClient } from '../api'

export async function getSpendingAnalyticsApi(
  period: AnalyticsPeriod = 'monthly',
): Promise<BackendSpendingAnalytics> {
  const { data } = await apiClient.get<BackendSpendingAnalytics>(
    '/api/v1/analytics/spending',
    { params: { period } },
  )
  return data
}
