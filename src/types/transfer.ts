import type { Currency } from './money.ts'

export type TransferRequest = {
  recipientEmail: string
  currency: Currency
  amount: number
}

export type TransferResult = {
  transaction: {
    id: string
    transferId: string
    operation: 'transfer_sent'
    recipientEmail: string
    from: Currency
    to: Currency
    amount: number
    converted: null
    rate: null
    createdAt: string
  }
  balance: { currency: Currency; amount: number }
}