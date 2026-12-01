import type { WalletSummary } from '../../types/wallet.ts'

const sampleSummary: WalletSummary = {
  totalUsd: '1000.00',
  balances: [
    { currency: 'USD', amount: '654.20', usdValue: '654.20' },
    { currency: 'EUR', amount: '252.78', usdValue: '278.00' },
    { currency: 'ARS', amount: '105264.00', usdValue: '67.80' },
  ],
  movements: [
    {
      id: '3',
      type: 'INTERCAMBIO',
      from: { currency: 'USD', amount: '100.00' },
      to: { currency: 'EUR', amount: '90.93' },
      date: '2026-11-30T16:20:00-03:00',
    },
    {
      id: '2',
      type: 'VENTA',
      from: { currency: 'EUR', amount: '20.00' },
      to: { currency: 'ARS', amount: '34151.80' },
      date: '2026-11-30T15:10:00-03:00',
    },
    {
      id: '1',
      type: 'COMPRA',
      from: { currency: 'ARS', amount: '465792.00' },
      to: { currency: 'USD', amount: '300.00' },
      date: '2026-11-29T14:05:00-03:00',
    },
  ],
  rates: [
    { from: 'USD', to: 'ARS', value: '1552.64' },
    { from: 'EUR', to: 'ARS', value: '1707.59' },
    { from: 'USD', to: 'EUR', value: '0.9093' },
  ],
}

export async function getWalletSummary(): Promise<WalletSummary> {
  return sampleSummary
}
