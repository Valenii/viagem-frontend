import type { Currency } from '../../types/money.ts'
import type { TradePreview, TradeRequest, TradeResult } from '../../types/trade.ts'
import { operationOf } from '../../components/trade/operation.ts'
import { ApiError } from '../errors.ts'
import { getWalletSummary } from './wallet.ts'

const sampleArsPerUnit: Record<Currency, number> = {
  ARS: 1,
  USD: 1552.64,
  EUR: 1707.59,
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function sampleRate(from: Currency, to: Currency) {
  return Number((sampleArsPerUnit[from] / sampleArsPerUnit[to]).toFixed(10))
}

export async function getPreview(from: Currency, to: Currency, amount: number): Promise<TradePreview> {
  const rate = sampleRate(from, to)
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

export async function confirmTrade(request: TradeRequest): Promise<TradeResult> {
  const { balances } = await getWalletSummary()
  const balanceOf = (currency: Currency) =>
    Number(balances.find((balance) => balance.currency === currency)?.amount ?? 0)

  if (request.amount > balanceOf(request.from)) {
    throw new ApiError(`No tenés saldo suficiente en ${request.from}`, 400)
  }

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
