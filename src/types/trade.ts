import type { Currency } from './money.ts'

export type Operation = 'buy' | 'sell' | 'swap'

export type TradePreview = {
  from: Currency
  to: Currency
  rate: number
  source: string
  updatedAt: string
  amount: number
  converted: number
}

export type TradeRequest = {
  from: Currency
  to: Currency
  amount: number
  rate: number
}

export type TradeTransaction = {
  id: string
  operation: Operation
  from: Currency
  to: Currency
  amount: number
  converted: number
  rate: number
  createdAt: string
}

export type TradeResult = {
  transaction: TradeTransaction
  balances: { currency: Currency; amount: number }[]
}
