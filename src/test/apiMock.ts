import { AxiosError, type AxiosAdapter } from 'axios'
import { vi } from 'vitest'
import { apiClient } from '../api/client.ts'

export function respondWith(status: number, data: unknown = {}) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => {
    const response = { data, status, statusText: '', headers: {}, config }
    if (status >= 400) throw new AxiosError('Error', undefined, config, undefined, response)
    return response
  })
  apiClient.defaults.adapter = adapter
  return adapter
}

export function failWithoutResponse() {
  apiClient.defaults.adapter = async (config) => {
    throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
  }
}

export function respondByUrl(responses: Record<string, unknown>) {
  apiClient.defaults.adapter = async (config) => {
    const { from, to } = config.params ?? {}
    const key = from ? `${config.url}?from=${from}&to=${to}` : String(config.url)
    if (!(key in responses)) throw new AxiosError(`Sin respuesta para ${key}`)
    return { data: responses[key], status: 200, statusText: '', headers: {}, config }
  }
}