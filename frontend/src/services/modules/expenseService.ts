import type {
  BackendExpense,
  BackendExpenseCreatePayload,
  BackendExpenseUpdatePayload,
  BackendPaginatedExpenses,
  ExpenseQueryParams,
} from '../../types/financeApi'
import type { MessageResponse } from '../../types/auth'
import { apiClient } from '../api'

export async function createExpenseApi(
  payload: BackendExpenseCreatePayload,
): Promise<BackendExpense> {
  const { data } = await apiClient.post<BackendExpense>(
    '/api/v1/expenses',
    payload,
  )
  return data
}

export async function listExpensesApi(
  params: ExpenseQueryParams = {},
): Promise<BackendPaginatedExpenses> {
  const { data } = await apiClient.get<BackendPaginatedExpenses>(
    '/api/v1/expenses',
    { params },
  )
  return data
}

export async function getExpenseByIdApi(
  expenseId: string,
): Promise<BackendExpense> {
  const { data } = await apiClient.get<BackendExpense>(
    `/api/v1/expenses/${expenseId}`,
  )
  return data
}

export async function updateExpenseApi(
  expenseId: string,
  payload: BackendExpenseUpdatePayload,
): Promise<BackendExpense> {
  const { data } = await apiClient.put<BackendExpense>(
    `/api/v1/expenses/${expenseId}`,
    payload,
  )
  return data
}

export async function deleteExpenseApi(
  expenseId: string,
): Promise<MessageResponse> {
  const { data } = await apiClient.delete<MessageResponse>(
    `/api/v1/expenses/${expenseId}`,
  )
  return data
}
