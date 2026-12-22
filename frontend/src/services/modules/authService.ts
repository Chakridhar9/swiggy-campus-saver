import type {
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  RegisterResponse,
  ResetPasswordPayload,
  SendVerificationOtpPayload,
  TokenResponse,
  VerifyEmailPayload,
} from '../../types/auth'
import { apiClient } from '../api'

export async function registerApi(
  payload: RegisterPayload,
): Promise<RegisterResponse> {
  const { data } = await apiClient.post<RegisterResponse>(
    '/api/v1/auth/register',
    payload,
  )
  return data
}

export async function sendVerificationOtpApi(
  payload: SendVerificationOtpPayload,
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    '/api/v1/auth/send-verification-otp',
    payload,
  )
  return data
}

export async function verifyEmailApi(
  payload: VerifyEmailPayload,
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    '/api/v1/auth/verify-email',
    payload,
  )
  return data
}

export async function loginApi(payload: LoginPayload): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>(
    '/api/v1/auth/login',
    payload,
  )
  return data
}

export async function getCurrentStudentApi(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>('/api/v1/auth/me')
  return data
}

export async function forgotPasswordApi(
  payload: ForgotPasswordPayload,
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    '/api/v1/auth/forgot-password',
    payload,
  )
  return data
}

export async function resetPasswordApi(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    '/api/v1/auth/reset-password',
    payload,
  )
  return data
}

export async function logoutApi(): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>('/api/v1/auth/logout')
  return data
}
