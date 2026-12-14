import { describe, expect, it } from 'vitest'
import { respondWith } from '../../test/apiMock.ts'
import { ApiError } from '../errors.ts'
import { confirmTrade, getPreview } from './trade.ts'

const preview = {
  from: 'USD',
  to: 'ARS',
  rate: 1552.64,
  source: 'frankfurter',
  updatedAt: '2026-12-09T16:20:00.000Z',
  amount: 100,
  converted: 155264,
}

describe('trade service', () => {
  it('la vista previa pide /rates/preview con las monedas y el monto', async () => {
    const adapter = respondWith(200, preview)

    const result = await getPreview('USD', 'ARS', 100)

    expect(result).toEqual(preview)
    const [config] = adapter.mock.calls[0]
    expect(config.method).toBe('get')
    expect(config.url).toBe('/rates/preview')
    expect(config.params).toEqual({ from: 'USD', to: 'ARS', amount: 100 })
  })

  it('confirmar manda la operación a /transactions y devuelve la respuesta', async () => {
    const response = {
      transaction: { id: '1', operation: 'sell', from: 'USD', to: 'ARS', amount: 100, converted: 155264, rate: 1552.64, createdAt: '2026-12-09T16:20:05.000Z' },
      balances: [
        { currency: 'USD', amount: 554.2 },
        { currency: 'ARS', amount: 260528 },
      ],
    }
    const adapter = respondWith(201, response)
    const request = { from: 'USD' as const, to: 'ARS' as const, amount: 100, rate: 1552.64 }

    const result = await confirmTrade(request)

    expect(result).toEqual(response)
    const [config] = adapter.mock.calls[0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/transactions')
    expect(JSON.parse(config.data)).toEqual(request)
  })

  it('si el back rechaza, devuelve su mensaje', async () => {
    respondWith(400, { error: 'No tenés saldo suficiente en USD' })

    const error = await confirmTrade({ from: 'USD', to: 'ARS', amount: 5000, rate: 1552.64 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No tenés saldo suficiente en USD')
    expect(error.status).toBe(400)
  })
})