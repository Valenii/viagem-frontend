import type { Currency } from './money.ts'

export type Balance = {
  currency: Currency
  amount: string
  usdValue: string
}

export type MovementType = 'COMPRA' | 'VENTA' | 'INTERCAMBIO'

export type Movement = {
  id: string
  type: MovementType
  from: { currency: Currency; amount: string }
  to: { currency: Currency; amount: string }
  date: string
}

export type Rate = {
  from: Currency
  to: Currency
  value: string
}

export type WalletSummary = {
  totalUsd: string
  balances: Balance[]
  movements: Movement[]
  rates: Rate[]
}
