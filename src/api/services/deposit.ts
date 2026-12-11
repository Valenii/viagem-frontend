import type { DepositRequest, DepositResult } from '../../types/deposit.ts'
import { ApiError } from '../errors.ts'
import { getWalletSummary } from './wallet.ts'

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

function hasTwoDecimalsAtMost(value: number) {
  return Math.abs(value * 100 - Math.round(value * 100)) < 1e-9
}

export async function sendDeposit(request: DepositRequest): Promise<DepositResult> {
  if (!Number.isFinite(request.amount) || request.amount <= 0 || !hasTwoDecimalsAtMost(request.amount)) {
    throw new ApiError('Ingresá un monto válido, positivo y con hasta 2 decimales', 400)
  }

  const { balances } = await getWalletSummary()
  const current = Number(balances.find((balance) => balance.currency === request.currency)?.amount ?? 0)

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
    balance: { currency: request.currency, amount: roundMoney(current + request.amount) },
  }
}
