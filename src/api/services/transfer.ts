import type { TransferRequest, TransferResult } from '../../types/transfer.ts'
import { ApiError } from '../errors.ts'
import { getWalletSummary } from './wallet.ts'

const SAMPLE_OWN_EMAIL = 'ana@mail.com'

function roundMoney(value: number) {
  return Math.round(value * 100) / 100
}

export async function sendTransfer(request: TransferRequest): Promise<TransferResult> {
  const { balances } = await getWalletSummary()
  const recipientEmail = request.recipientEmail.trim().toLowerCase()

  if (recipientEmail === SAMPLE_OWN_EMAIL) {
    throw new ApiError('No podés realizar una transferencia a tu propia billetera', 400)
  }
  if (recipientEmail.endsWith('@noexiste.com')) {
    throw new ApiError('No existe un usuario con ese correo electrónico', 404)
  }

  const available = Number(balances.find((balance) => balance.currency === request.currency)?.amount ?? 0)
  if (request.amount > available) {
    throw new ApiError(`No tenés saldo suficiente en ${request.currency}`, 400)
  }

  return {
    transaction: {
      id: crypto.randomUUID(),
      transferId: crypto.randomUUID(),
      operation: 'transfer_sent',
      recipientEmail,
      from: request.currency,
      to: request.currency,
      amount: request.amount,
      converted: null,
      rate: null,
      createdAt: new Date().toISOString(),
    },
    balance: { currency: request.currency, amount: roundMoney(available - request.amount) },
  }
}