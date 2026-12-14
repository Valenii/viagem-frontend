import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failWithoutResponse, respondWith } from '../test/apiMock.ts'
import { apiClient, setUnauthorizedHandler } from './client.ts'
import { ApiError } from './errors.ts'
import { tokenStorage } from './tokenStorage.ts'

async function requestError(): Promise<ApiError> {
  try {
    await apiClient.get('/auth/me')
  } catch (error) {
    if (error instanceof ApiError) return error
    throw error
  }
  throw new Error('El pedido tenía que fallar')
}

describe('apiClient', () => {
  const onUnauthorized = vi.fn()

  beforeEach(() => {
    localStorage.clear()
    onUnauthorized.mockClear()
    setUnauthorizedHandler(onUnauthorized)
  })

  afterEach(() => {
    setUnauthorizedHandler(() => {})
  })

  it('con token guardado manda el header Authorization', async () => {
    tokenStorage.set('token-de-prueba')
    const adapter = respondWith(200)

    await apiClient.get('/auth/me')

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer token-de-prueba')
  })

  it('sin token no manda el header Authorization', async () => {
    const adapter = respondWith(200)

    await apiClient.get('/health')

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined()
  })

  it('un 401 con token cierra la sesión', async () => {
    tokenStorage.set('token-vencido')
    respondWith(401, { error: 'Token inválido o vencido' })

    await requestError()

    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('un 401 sin token no cierra la sesión', async () => {
    respondWith(401, { error: 'Email o contraseña incorrectos' })

    await requestError()

    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('otro error no cierra la sesión', async () => {
    tokenStorage.set('token-de-prueba')
    respondWith(500)

    await requestError()

    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('devuelve el mensaje de error del back y su status', async () => {
    respondWith(401, { error: 'Email o contraseña incorrectos' })

    const error = await requestError()

    expect(error.message).toBe('Email o contraseña incorrectos')
    expect(error.status).toBe(401)
  })

  it('si el back no manda el error, usa un mensaje genérico', async () => {
    respondWith(400, '<html>Bad Request</html>')

    const error = await requestError()

    expect(error.message).toBe('Algo salió mal. Probá de nuevo en un rato.')
    expect(error.status).toBe(400)
  })

  it('con un error del servidor muestra un mensaje claro', async () => {
    respondWith(500, '<html>Internal Server Error</html>')

    const error = await requestError()

    expect(error.message).toBe('Tuvimos un problema en el servidor. Probá de nuevo en unos minutos.')
    expect(error.status).toBe(500)
  })

  it('sin respuesta del servidor avisa que no hay conexión', async () => {
    failWithoutResponse()

    const error = await requestError()

    expect(error.message).toBe('No pudimos conectarnos con el servidor. Revisá tu conexión.')
    expect(error.status).toBeNull()
  })
})
