import type { Currency } from '../../types/money.ts'

export function formatMoney(value: string | number, currency: Currency) {
  const { maximumFractionDigits = 2 } = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency,
  }).resolvedOptions()

  const amount = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: maximumFractionDigits,
    maximumFractionDigits,
  }).format(Number(value))

  return `${currency} ${amount}`
}