export interface ApiError {
  message: string
  status: number | null
  code: string | null
  details?: unknown
}
