import { describe, expect, it } from 'vitest'
import { ApiError } from '../errors.ts'
import { confirmTrade, getPreview } from './trade.ts'

describe('trade service (datos de ejemplo)', () => {
  it('la vista previa calcula lo que se recibe con la tasa', async () => {
    const preview = await getPreview('USD', 'ARS', 100)

    expect(preview).toMatchObject({ from: 'USD', to: 'ARS', amount: 100, rate: 1552.64, converted: 155264 })
  })

  it('confirmar devuelve la transacción y los dos saldos que cambian', async () => {
    const result = await confirmTrade({ from: 'USD', to: 'EUR', amount: 100, rate: 0.9093 })

    expect(result.transaction).toMatchObject({ operation: 'swap', from: 'USD', to: 'EUR', converted: 90.93 })
    expect(result.balances).toEqual([
      { currency: 'USD', amount: 554.2 },
      { currency: 'EUR', amount: 343.71 },
    ])
  })

  it('confirmar sin saldo suficiente falla con un mensaje claro', async () => {
    const error = await confirmTrade({ from: 'USD', to: 'ARS', amount: 5000, rate: 1552.64 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No tenés saldo suficiente en USD')
    expect(error.status).toBe(400)
  })
})
