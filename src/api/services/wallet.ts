import type { Currency } from '../../types/money.ts'
import type { Movement, Rate, WalletSummary } from '../../types/wallet.ts'
import { apiClient } from '../client.ts'

type WalletResponse = {
  wallet: { id: string; balances: { currency: Currency; amount: number }[] }
}

const ratePairs: [Currency, Currency][] = [
  ['USD', 'ARS'],
  ['EUR', 'ARS'],
  ['USD', 'EUR'],
]

export async function getBalances() {
  const { data } = await apiClient.get<WalletResponse>('/wallet')
  return data.wallet.balances
}

async function getRate(from: Currency, to: Currency): Promise<Rate> {
  const { data } = await apiClient.get<{ rate: number }>('/rates', { params: { from, to } })
  return { from, to, value: String(data.rate) }
}

export async function getMovements(limit = 50) {
  const { data } = await apiClient.get<{ transactions: Movement[]; total: number }>('/transactions', {
    params: { limit },
  })
  return data.transactions
}

export async function getWalletSummary(): Promise<WalletSummary> {
  const [balances, movements, rates] = await Promise.all([
    getBalances(),
    getMovements(3),
    Promise.all(ratePairs.map(([from, to]) => getRate(from, to))),
  ])

  const unitsPerUsd: Record<Currency, number> = {
    USD: 1,
    ARS: Number(rates[0].value),
    EUR: Number(rates[2].value),
  }
  const withUsd = balances.map(({ currency, amount }) => ({
    currency,
    amount: amount.toFixed(2),
    usdValue: (amount / unitsPerUsd[currency]).toFixed(2),
  }))
  const totalUsd = balances
    .reduce((total, { currency, amount }) => total + amount / unitsPerUsd[currency], 0)
    .toFixed(2)

  return { totalUsd, balances: withUsd, movements, rates }
}