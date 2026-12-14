import { describe, expect, it } from 'vitest'
import { respondByUrl, respondWith } from '../../test/apiMock.ts'
import { getBalances, getMovements, getWalletSummary } from './wallet.ts'

const movement = {
  id: '1',
  operation: 'deposit',
  from: null,
  to: 'USD',
  amount: 1000,
  converted: 1000,
  rate: null,
  createdAt: '2026-12-09T16:00:00.000Z',
}

describe('wallet service', () => {
  it('getBalances pide /wallet y devuelve los saldos', async () => {
    const balances = [
      { currency: 'ARS', amount: 0 },
      { currency: 'EUR', amount: 0 },
      { currency: 'USD', amount: 1000 },
    ]
    const adapter = respondWith(200, { wallet: { id: '1', balances } })

    expect(await getBalances()).toEqual(balances)
    expect(adapter.mock.calls[0][0].url).toBe('/wallet')
  })

  it('getMovements pide /transactions con el límite y devuelve los movimientos', async () => {
    const adapter = respondWith(200, { transactions: [movement], total: 1 })

    expect(await getMovements()).toEqual([movement])
    expect(adapter.mock.calls[0][0].url).toBe('/transactions')
    expect(adapter.mock.calls[0][0].params).toEqual({ limit: 50 })
  })

  it('getWalletSummary calcula el valor en dólares de cada saldo y el total', async () => {
    respondByUrl({
      '/wallet': {
        wallet: {
          id: '1',
          balances: [
            { currency: 'ARS', amount: 150000 },
            { currency: 'EUR', amount: 90 },
            { currency: 'USD', amount: 500 },
          ],
        },
      },
      '/transactions': { transactions: [movement], total: 1 },
      '/rates?from=USD&to=ARS': { rate: 1500 },
      '/rates?from=EUR&to=ARS': { rate: 1700 },
      '/rates?from=USD&to=EUR': { rate: 0.9 },
    })

    const summary = await getWalletSummary()

    expect(summary.totalUsd).toBe('700.00')
    expect(summary.balances).toEqual([
      { currency: 'ARS', amount: '150000.00', usdValue: '100.00' },
      { currency: 'EUR', amount: '90.00', usdValue: '100.00' },
      { currency: 'USD', amount: '500.00', usdValue: '500.00' },
    ])
    expect(summary.movements).toEqual([movement])
    expect(summary.rates).toEqual([
      { from: 'USD', to: 'ARS', value: '1500' },
      { from: 'EUR', to: 'ARS', value: '1700' },
      { from: 'USD', to: 'EUR', value: '0.9' },
    ])
  })
})