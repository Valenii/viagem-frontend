import { describe, expect, it } from 'vitest'
import { failWithoutResponse, respondWith } from '../../test/apiMock.ts'
import { ApiError } from '../errors.ts'
import { sendMessage } from './chat.ts'

describe('chat service', () => {
  it('manda la pregunta y los últimos 6 mensajes a /chat, con más tiempo de espera', async () => {
    const adapter = respondWith(200, { reply: 'Andá a Operar.', outOfScope: false })
    const history = Array.from({ length: 8 }, (_, index) => ({
      role: index % 2 === 0 ? ('user' as const) : ('assistant' as const),
      text: `mensaje ${index}`,
    }))

    const answer = await sendMessage('¿Cómo compro dólares?', history)

    expect(answer).toEqual({ reply: 'Andá a Operar.', outOfScope: false })
    const [config] = adapter.mock.calls[0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/chat')
    expect(config.timeout).toBe(25000)
    expect(JSON.parse(config.data)).toEqual({ message: '¿Cómo compro dólares?', history: history.slice(-6) })
  })

  it.each([
    [400, 'Tu pregunta puede tener hasta 500 caracteres'],
    [429, 'Hiciste muchas preguntas seguidas. Esperá un minuto.'],
  ])('si el back responde %i, devuelve su mensaje', async (status, message) => {
    respondWith(status, { error: message })

    const error = await sendMessage('Hola', []).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe(message)
  })

  it('si el asistente no está disponible (503), lo dice con claridad', async () => {
    respondWith(503, { error: 'El asistente no está disponible ahora. Probá de nuevo en unos minutos.' })

    const error = await sendMessage('Hola', []).catch((e) => e)

    expect(error.message).toBe('El asistente no está disponible ahora. Probá de nuevo en unos minutos.')
    expect(error.status).toBe(503)
  })

  it('sin conexión, avisa que no pudo conectarse', async () => {
    failWithoutResponse()

    const error = await sendMessage('Hola', []).catch((e) => e)

    expect(error.message).toBe('No pudimos conectarnos con el servidor. Revisá tu conexión.')
  })
})
