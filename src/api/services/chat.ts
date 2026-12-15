import type { ChatMessage, ChatReply } from '../../types/chat.ts'
import { apiClient } from '../client.ts'
import { ApiError } from '../errors.ts'

export const MAX_MESSAGE_LENGTH = 500
export const MAX_HISTORY = 6

// Si falla Gemini, el back prueba con el respaldo: puede tardar más que el resto de la API.
const CHAT_TIMEOUT_MS = 25000

const UNAVAILABLE_MESSAGE = 'El asistente no está disponible ahora. Probá de nuevo en unos minutos.'

export async function sendMessage(message: string, history: ChatMessage[]): Promise<ChatReply> {
  try {
    const { data } = await apiClient.post<ChatReply>(
      '/chat',
      { message, history: history.slice(-MAX_HISTORY) },
      { timeout: CHAT_TIMEOUT_MS },
    )
    return data
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) throw new ApiError(UNAVAILABLE_MESSAGE, 503)
    throw error
  }
}
