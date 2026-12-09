import type { Currency } from '../../types/money.ts'
import type { Operation } from '../../types/trade.ts'

export const operationLabels: Record<Operation, string> = {
  buy: 'Compra',
  sell: 'Venta',
  swap: 'Intercambio',
}

export const confirmLabels: Record<Operation, string> = {
  buy: 'Confirmar compra',
  sell: 'Confirmar venta',
  swap: 'Confirmar intercambio',
}

export function operationOf(from: Currency, to: Currency): Operation {
  if (from === 'ARS') return 'buy'
  if (to === 'ARS') return 'sell'
  return 'swap'
}
