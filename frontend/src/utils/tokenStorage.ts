const ACCESS_TOKEN_KEY = 'swiggy_campus_saver_access_token'

let inMemoryToken: string | null = null

export function getAccessToken(): string | null {
  if (inMemoryToken) return inMemoryToken
  try {
    const stored = sessionStorage.getItem(ACCESS_TOKEN_KEY)
    inMemoryToken = stored
    return stored
  } catch {
    return null
  }
}

export function setAccessToken(token: string): void {
  inMemoryToken = token
  try {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, token)
  } catch {
    // Fallback to in-memory only when sessionStorage is restricted
  }
}

export function clearAccessToken(): void {
  inMemoryToken = null
  try {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY)
  } catch {
    // Ignore storage errors
  }
}
