import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { describe, expect, it } from 'vitest'
import { ApiError, toApiError } from './errors.ts'

function axiosErrorWith(status: number, data: unknown) {
  const config = { headers: {} } as InternalAxiosRequestConfig
  const response = { data, status, statusText: '', headers: {}, config } as AxiosResponse
  return new AxiosError('Error', undefined, config, undefined, response)
}

describe('toApiError', () => {
  it('con un error 4xx muestra el mensaje del back', () => {
    const error = toApiError(axiosErrorWith(400, { error: 'El email no es válido' }))

    expect(error.message).toBe('El email no es válido')
    expect(error.status).toBe(400)
  })

  it('con un error 4xx guarda el cuerpo de la respuesta en data', () => {
    const body = { error: 'La tasa cambió.', preview: { rate: 1 } }
    const error = toApiError(axiosErrorWith(409, body))

    expect(error.data).toEqual(body)
  })

  it('con un error 5xx muestra un mensaje claro en vez del texto del back', () => {
    const error = toApiError(axiosErrorWith(500, { error: 'Error interno del servidor' }))

    expect(error.message).toBe('Tuvimos un problema en el servidor. Probá de nuevo en unos minutos.')
    expect(error.status).toBe(500)
  })

  it('sin respuesta avisa que no hubo conexión', () => {
    const error = toApiError(new AxiosError('Network Error', AxiosError.ERR_NETWORK))

    expect(error.message).toBe('No pudimos conectarnos con el servidor. Revisá tu conexión.')
    expect(error.status).toBeNull()
  })

  it('un error que no es de axios muestra un mensaje genérico', () => {
    const error = toApiError(new Error('algo raro'))

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Algo salió mal. Probá de nuevo en un rato.')
  })
})
