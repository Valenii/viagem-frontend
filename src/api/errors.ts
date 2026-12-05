import { isAxiosError } from 'axios'

const GENERIC_MESSAGE = 'Algo salió mal. Probá de nuevo en un rato.'
const CONNECTION_MESSAGE = 'No pudimos conectarnos con el servidor. Revisá tu conexión.'
const SERVER_MESSAGE = 'Tuvimos un problema en el servidor. Probá de nuevo en unos minutos.'

export class ApiError extends Error {
  status: number | null

  constructor(message: string, status: number | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function messageFrom(data: unknown) {
  if (typeof data === 'object' && data !== null && 'error' in data) {
    const { error } = data
    if (typeof error === 'string' && error.trim()) return error
  }
  return GENERIC_MESSAGE
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response
      return new ApiError(status >= 500 ? SERVER_MESSAGE : messageFrom(data), status)
    }
    return new ApiError(CONNECTION_MESSAGE, null)
  }
  return new ApiError(GENERIC_MESSAGE, null)
}
