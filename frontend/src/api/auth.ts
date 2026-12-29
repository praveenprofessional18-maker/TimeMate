import { ApiError, request } from './client'
import { clearToken, getToken, saveToken } from './session'

export type Credentials = { email: string; password: string }

export async function login(credentials: Credentials) {
  const result = await request<{ access_token: string }>('/auth/login', {
    method: 'POST',
    body: credentials,
  })
  saveToken(result.access_token)
}

export async function logout() {
  const token = getToken()
  clearToken()
  if (token) await request('/auth/logout', { method: 'POST', token })
}

export type CustomerSignUp = Credentials & {
  full_name: string
  date_of_birth: string
  city: string
  bio: string
}

// Safe to retry: an existing account or profile is not treated as a failure.
export async function registerCustomer({ email, password, ...profile }: CustomerSignUp) {
  const ignoreConflict = (error: unknown) => {
    if (!(error instanceof ApiError) || error.status !== 409) throw error
  }
  await request('/auth/register', {
    method: 'POST',
    body: { email, password, role: 'customer' },
  }).catch(ignoreConflict)
  await login({ email, password })
  await request('/profiles/customer', {
    method: 'POST',
    body: profile,
    token: getToken(),
  }).catch(ignoreConflict)
}
