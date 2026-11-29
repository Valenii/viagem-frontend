import axios, { isAxiosError } from 'axios'
import { toApiError } from './errors.ts'
import { tokenStorage } from './tokenStorage.ts'

let onUnauthorized: () => void = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
})

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401 && error.config?.headers.Authorization) {
      onUnauthorized()
    }
    return Promise.reject(toApiError(error))
  },
)
