import axios, { AxiosError, type AxiosInstance } from 'axios'
import type { ApiError } from '../../types/api'
import { getAccessToken } from '../../utils/tokenStorage'

const DEFAULT_TIMEOUT_MS = 10000

const parsedTimeout = Number(import.meta.env.VITE_API_TIMEOUT)
const requestTimeout =
  Number.isFinite(parsedTimeout) && parsedTimeout > 0
    ? parsedTimeout
    : DEFAULT_TIMEOUT_MS

let unauthorizedHandler: (() => void) | null = null

export function setOnUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

interface FastApiValidationItem {
  msg?: string
}

interface FastApiErrorPayload {
  message?: string
  detail?: string | FastApiValidationItem[]
}

function extractErrorMessage(
  axiosError: AxiosError<FastApiErrorPayload>,
): string {
  const data = axiosError.response?.data

  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail
  }

  if (Array.isArray(data?.detail) && data.detail.length > 0) {
    const firstMsg = data.detail[0]?.msg
    if (firstMsg) {
      return firstMsg.replace(/^Value error,\s*/i, '')
    }
  }

  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message
  }

  if (axiosError.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.'
  }

  if (!axiosError.response) {
    return 'Unable to reach the backend server. Please verify it is running.'
  }

  return axiosError.message || 'An unexpected error occurred.'
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<FastApiErrorPayload>
    const status = axiosError.response?.status ?? null

    return {
      message: extractErrorMessage(axiosError),
      status,
      code: axiosError.code ?? null,
      details: axiosError.response?.data,
    }
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      status: null,
      code: null,
    }
  }

  return {
    message: 'An unknown error occurred.',
    status: null,
    code: null,
    details: error,
  }
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000',
  timeout: requestTimeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? ''
      const isAuthLogin = requestUrl.includes('/auth/login')
      if (!isAuthLogin && unauthorizedHandler) {
        unauthorizedHandler()
      }
    }
    return Promise.reject(normalizeApiError(error))
  },
)
