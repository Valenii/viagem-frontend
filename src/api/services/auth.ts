import type { AuthUser, LoginValues, RegisterValues } from '../../types/auth.ts'
import { apiClient } from '../client.ts'

type LoginResponse = { token: string; user: AuthUser }

export async function login(values: LoginValues) {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', values)
  return data
}

export async function register(values: RegisterValues) {
  await apiClient.post('/auth/register', values)
}

export async function getMe() {
  const { data } = await apiClient.get<{ user: AuthUser }>('/auth/me')
  return data.user
}
