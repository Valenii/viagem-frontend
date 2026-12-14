import type { Currency } from './money.ts'

export type DepositRequest = {
  currency: Currency
  amount: number
}

export type DepositResult = {
  transaction: {
    id: string
    operation: 'deposit'
    from: null
    to: Currency
    amount: number
    converted: number
    rate: null
    createdAt: string
  }
  balance: { currency: Currency; amount: number }
}
