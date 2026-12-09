import { describe, expect, it } from 'vitest'
import { formatMoney } from './formatMoney.ts'

describe('formatMoney', () => {
  it('formatea con punto de miles y coma decimal', () => {
    expect(formatMoney('1250.5', 'USD')).toBe('USD 1.250,50')
  })

  it('siempre muestra los decimales de la moneda', () => {
    expect(formatMoney('465792', 'ARS')).toBe('ARS 465.792,00')
  })

  it('acepta números además de texto', () => {
    expect(formatMoney(90.93, 'EUR')).toBe('EUR 90,93')
  })

  it('redondea a los decimales de la moneda', () => {
    expect(formatMoney('20.456', 'EUR')).toBe('EUR 20,46')
  })
})