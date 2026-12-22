export interface AuthUser {
  id: string
  full_name: string
  email: string
  is_active: boolean
  is_email_verified: boolean
  created_at: string
}

export interface RegisterPayload {
  full_name: string
  email: string
  password: string
  confirm_password: string
}

export interface RegisterResponse {
  message: string
  user: AuthUser
}

export interface SendVerificationOtpPayload {
  email: string
}

export interface VerifyEmailPayload {
  email: string
  otp: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number
  user: AuthUser
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  email: string
  otp: string
  new_password: string
  confirm_password: string
}

export interface MessageResponse {
  message: string
}

export interface BackendStudentProfile {
  user_id: string
  college_name: string
  course: string
  branch: string
  academic_year: string
  phone_number: string | null
  created_at: string
  updated_at: string
}

export interface BackendProfileStatusResponse {
  exists: boolean
  profile: BackendStudentProfile | null
  message: string
}

export interface BackendProfileUpsertPayload {
  college_name: string
  course: string
  branch: string
  academic_year: string
  phone_number: string | null
}

export interface BackendUserPreferences {
  user_id: string
  dietary_preference: string
  favorite_cuisines: string[]
  preferred_meal_categories: string[]
  max_meal_price: number | string | null
  max_delivery_time: number | null
  is_default: boolean
  created_at: string | null
  updated_at: string | null
}

export interface BackendPreferencesUpsertPayload {
  dietary_preference: string
  favorite_cuisines: string[]
  preferred_meal_categories: string[]
  max_meal_price: number | null
  max_delivery_time: number | null
}
