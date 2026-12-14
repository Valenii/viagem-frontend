import { operationOf } from '../components/trade/operation.ts'
import type { DepositRequest, DepositResult } from '../types/deposit.ts'
import type { Currency } from '../types/money.ts'
import type { TradePreview, TradeRequest, TradeResult } from '../types/trade.ts'
import type { TransferRequest, TransferResult } from '../types/transfer.ts'

export const sampleBalances: { currency: Currency; amount: number }[] = [
  { currency: 'USD', amount: 654.2 },
  { currency: 'EUR', amount: 252.78 },
  { currency: 'ARS', amount: 105264 },
]

const arsPerUnit: Record<Currency, number> = {
  ARS: 1,
  USD: 1552.64,
  EUR: 1707.59,
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function balanceOf(currency: Currency) {
  return sampleBalances.find((balance) => balance.currency === currency)?.amount ?? 0
}

export async function samplePreview(from: Currency, to: Currency, amount: number): Promise<TradePreview> {
  const rate = Number((arsPerUnit[from] / arsPerUnit[to]).toFixed(10))
  return {
    from,
    to,
    rate,
    source: 'frankfurter',
    updatedAt: new Date().toISOString(),
    amount,
    converted: roundMoney(amount * rate),
  }
}

export async function sampleConfirmTrade(request: TradeRequest): Promise<TradeResult> {
  const converted = roundMoney(request.amount * request.rate)
  return {
    transaction: {
      id: crypto.randomUUID(),
      operation: operationOf(request.from, request.to),
      from: request.from,
      to: request.to,
      amount: request.amount,
      converted,
      rate: request.rate,
      createdAt: new Date().toISOString(),
    },
    balances: [
      { currency: request.from, amount: roundMoney(balanceOf(request.from) - request.amount) },
      { currency: request.to, amount: roundMoney(balanceOf(request.to) + converted) },
    ],
  }
}

export async function sampleDeposit(request: DepositRequest): Promise<DepositResult> {
  return {
    transaction: {
      id: crypto.randomUUID(),
      operation: 'deposit',
      from: null,
      to: request.currency,
      amount: request.amount,
      converted: request.amount,
      rate: null,
      createdAt: new Date().toISOString(),
    },
    balance: { currency: request.currency, amount: roundMoney(balanceOf(request.currency) + request.amount) },
  }
}

export async function sampleTransfer(request: TransferRequest): Promise<TransferResult> {
  return {
    transaction: {
      id: crypto.randomUUID(),
      transferId: crypto.randomUUID(),
      operation: 'transfer_sent',
      recipientEmail: request.recipientEmail,
      from: request.currency,
      to: request.currency,
      amount: request.amount,
      converted: null,
      rate: null,
      createdAt: new Date().toISOString(),
    },
    balance: { currency: request.currency, amount: roundMoney(balanceOf(request.currency) - request.amount) },
  }
}