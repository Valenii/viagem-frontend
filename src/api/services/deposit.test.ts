import { describe, expect, it } from 'vitest'
import { respondWith } from '../../test/apiMock.ts'
import { ApiError } from '../errors.ts'
import { sendDeposit } from './deposit.ts'

describe('deposit service', () => {
  it('manda la moneda y el monto a /wallet/deposit y devuelve la respuesta', async () => {
    const response = {
      transaction: { id: '1', operation: 'deposit', from: null, to: 'USD', amount: 200, converted: 200, rate: null, createdAt: '2026-12-09T16:20:00.000Z' },
      balance: { currency: 'USD', amount: 1200 },
    }
    const adapter = respondWith(201, response)

    const result = await sendDeposit({ currency: 'USD', amount: 200 })

    expect(result).toEqual(response)
    const [config] = adapter.mock.calls[0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/wallet/deposit')
    expect(JSON.parse(config.data)).toEqual({ currency: 'USD', amount: 200 })
  })

  it('si el back rechaza, devuelve su mensaje', async () => {
    respondWith(400, { error: 'Podés depositar hasta 1.000.000 por operación' })

    const error = await sendDeposit({ currency: 'ARS', amount: 2000000 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Podés depositar hasta 1.000.000 por operación')
    expect(error.status).toBe(400)
  })
})