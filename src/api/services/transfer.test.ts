import { describe, expect, it } from 'vitest'
import { ApiError } from '../errors.ts'
import { sendTransfer } from './transfer.ts'

describe('transfer service (datos de ejemplo)', () => {
  it('con datos válidos devuelve la transferencia y el saldo nuevo', async () => {
    const result = await sendTransfer({ recipientEmail: 'juan@mail.com', currency: 'USD', amount: 50 })

    expect(result.transaction).toMatchObject({
      operation: 'transfer_sent',
      recipientEmail: 'juan@mail.com',
      from: 'USD',
      to: 'USD',
      amount: 50,
      converted: null,
      rate: null,
    })
    expect(result.balance).toEqual({ currency: 'USD', amount: 604.2 })
  })

  it('a tu propio email falla con un mensaje claro', async () => {
    const error = await sendTransfer({ recipientEmail: 'ana@mail.com', currency: 'USD', amount: 50 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No podés realizar una transferencia a tu propia billetera')
    expect(error.status).toBe(400)
  })

  it('a un email que no existe falla con un mensaje claro', async () => {
    const error = await sendTransfer({ recipientEmail: 'nadie@noexiste.com', currency: 'USD', amount: 50 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No existe un usuario con ese correo electrónico')
    expect(error.status).toBe(404)
  })

  it('sin saldo suficiente falla con la moneda elegida', async () => {
    const error = await sendTransfer({ recipientEmail: 'juan@mail.com', currency: 'EUR', amount: 1000 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No tenés saldo suficiente en EUR')
    expect(error.status).toBe(400)
  })
})