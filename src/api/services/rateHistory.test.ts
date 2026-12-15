import { AxiosError, type AxiosAdapter } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getRateHistory, rateHistoryClient } from './rateHistory.ts'

const originalAdapter = rateHistoryClient.defaults.adapter

function respond(data: unknown) {
  const adapter = vi.fn<AxiosAdapter>(async (config) => ({ data, status: 200, statusText: '', headers: {}, config }))
  rateHistoryClient.defaults.adapter = adapter
  return adapter
}

afterEach(() => {
  rateHistoryClient.defaults.adapter = originalAdapter
})

describe('getRateHistory', () => {
  it('pide los últimos 30 días del par y devuelve fecha y tasa', async () => {
    const adapter = respond([
      { date: '2026-11-15', base: 'USD', quote: 'ARS', rate: 1546.54 },
      { date: '2026-12-15', base: 'USD', quote: 'ARS', rate: 1629.45 },
    ])

    const points = await getRateHistory('USD', 'ARS', 30, new Date(2026, 11, 15))

    expect(adapter.mock.calls[0][0].params).toEqual({ base: 'USD', quotes: 'ARS', from: '2026-11-15', to: '2026-12-15' })
    expect(points).toEqual([
      { date: '2026-11-15', rate: 1546.54 },
      { date: '2026-12-15', rate: 1629.45 },
    ])
  })

  it('pide la cantidad de días que se le indica', async () => {
    const adapter = respond([
      { date: '2026-12-08', base: 'USD', quote: 'ARS', rate: 1600 },
      { date: '2026-12-15', base: 'USD', quote: 'ARS', rate: 1629.45 },
    ])

    await getRateHistory('USD', 'ARS', 7, new Date(2026, 11, 15))

    expect(adapter.mock.calls[0][0].params.from).toBe('2026-12-08')
  })

  it('se queda solo con la moneda pedida', async () => {
    respond([
      { date: '2026-12-14', base: 'USD', quote: 'EUR', rate: 0.9 },
      { date: '2026-12-14', base: 'USD', quote: 'ARS', rate: 1620 },
      { date: '2026-12-15', base: 'USD', quote: 'ARS', rate: 1629.45 },
    ])

    const points = await getRateHistory('USD', 'ARS', 30, new Date(2026, 11, 15))

    expect(points.map((point) => point.rate)).toEqual([1620, 1629.45])
  })

  it('si la API falla, avisa con un mensaje claro', async () => {
    rateHistoryClient.defaults.adapter = async (config) => {
      throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)
    }

    await expect(getRateHistory('USD', 'ARS')).rejects.toThrow('No pudimos traer cómo se movió la tasa.')
  })

  it('si vienen menos de dos datos, no se puede dibujar y avisa', async () => {
    respond([{ date: '2026-12-15', base: 'USD', quote: 'ARS', rate: 1629.45 }])

    await expect(getRateHistory('USD', 'ARS')).rejects.toThrow('No pudimos traer cómo se movió la tasa.')
  })
})
