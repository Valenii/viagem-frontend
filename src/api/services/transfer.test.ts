import { describe, expect, it } from 'vitest'
import { respondWith } from '../../test/apiMock.ts'
import { ApiError } from '../errors.ts'
import { sendTransfer } from './transfer.ts'

describe('transfer service', () => {
  it('manda el email, la moneda y el monto a /transactions/transfer y devuelve la respuesta', async () => {
    const response = {
      transaction: {
        id: '1',
        transferId: '2',
        operation: 'transfer_sent',
        recipientEmail: 'juan@mail.com',
        from: 'USD',
        to: 'USD',
        amount: 50,
        converted: null,
        rate: null,
        createdAt: '2026-12-09T20:30:00.000Z',
      },
      balance: { currency: 'USD', amount: 950 },
    }
    const adapter = respondWith(201, response)
    const request = { recipientEmail: 'juan@mail.com', currency: 'USD' as const, amount: 50 }

    const result = await sendTransfer(request)

    expect(result).toEqual(response)
    const [config] = adapter.mock.calls[0]
    expect(config.method).toBe('post')
    expect(config.url).toBe('/transactions/transfer')
    expect(JSON.parse(config.data)).toEqual(request)
  })

  it('si el back rechaza, devuelve su mensaje', async () => {
    respondWith(404, { error: 'No existe un usuario con ese correo electrónico' })

    const error = await sendTransfer({ recipientEmail: 'nadie@mail.com', currency: 'USD', amount: 50 }).catch((e) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('No existe un usuario con ese correo electrónico')
    expect(error.status).toBe(404)
  })
})