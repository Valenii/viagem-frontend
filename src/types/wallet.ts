import type { Currency } from './money.ts'

export type Balance = {
  currency: Currency
  amount: string
  usdValue: string
}

export type MovementOperation = 'deposit' | 'buy' | 'sell' | 'swap' | 'transfer_sent' | 'transfer_received'

export type Movement = {
  id: string
  operation: MovementOperation
  from: Currency | null
  to: Currency
  amount: number
  converted: number | null
  rate: number | null
  createdAt: string
  recipientEmail?: string
  senderEmail?: string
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