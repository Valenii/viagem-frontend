import { describe, expect, it } from 'vitest'
import { ApiError } from '../errors.ts'
import { sendDeposit } from './deposit.ts'

describe('deposit service (datos de ejemplo)', () => {
  it('con un monto válido devuelve el depósito y el saldo nuevo', async () => {
    const result = await sendDeposit({ currency: 'USD', amount: 200 })

    expect(result.transaction).toMatchObject({
      operation: 'deposit',
      from: null,
      to: 'USD',
      amount: 200,
      converted: 200,
      rate: null,
    })
    expect(result.balance).toEqual({ currency: 'USD', amount: 854.2 })
  })

  it('suma con centavos sin errores de redondeo', async () => {
    const result = await sendDeposit({ currency: 'EUR', amount: 0.1 })

    expect(result.balance).toEqual({ currency: 'EUR', amount: 252.88 })
  })

  it.each([0, -5, 10.123])('con %s falla con el mensaje del back', async (amount) => {
    const error = await sendDeposit({ currency: 'ARS', amount }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Ingresá un monto válido, positivo y con hasta 2 decimales')
    expect(error.status).toBe(400)
  })
})
