import { isAxiosError } from 'axios'

const GENERIC_MESSAGE = 'Algo salió mal. Probá de nuevo en un rato.'
const CONNECTION_MESSAGE = 'No pudimos conectarnos con el servidor. Revisá tu conexión.'

export class ApiError extends Error {
  status: number | null

  constructor(message: string, status: number | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function messageFrom(data: unknown) {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const { message } = data
    if (typeof message === 'string' && message.trim()) return message
  }
  return GENERIC_MESSAGE
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (isAxiosError(error)) {
    if (error.response) return new ApiError(messageFrom(error.response.data), error.response.status)
    return new ApiError(CONNECTION_MESSAGE, null)
  }
  return new ApiError(GENERIC_MESSAGE, null)
}
