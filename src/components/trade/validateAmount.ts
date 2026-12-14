import type { Currency } from '../../types/money.ts'

const AMOUNT_PATTERN = /^\d+([.,]\d{1,2})?$/

export function parseAmount(text: string) {
  const trimmed = text.trim()
  if (!AMOUNT_PATTERN.test(trimmed)) return null
  return Number(trimmed.replace(',', '.'))
}

export function validateAmount(text: string, available: number | undefined, currency: Currency) {
  if (!text.trim()) return 'Ingresá un monto'
  const amount = parseAmount(text)
  if (amount === null) return 'Ingresá un monto válido, con hasta 2 decimales'
  if (amount <= 0) return 'El monto tiene que ser mayor a 0'
  if (available !== undefined && amount > available) return `No tenés saldo suficiente en ${currency}`
  return undefined
}
