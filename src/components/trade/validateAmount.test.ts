import { describe, expect, it } from 'vitest'
import { parseAmount, validateAmount } from './validateAmount.ts'

describe('parseAmount', () => {
  it('acepta coma o punto decimal, con hasta 2 decimales', () => {
    expect(parseAmount('100')).toBe(100)
    expect(parseAmount('100,5')).toBe(100.5)
    expect(parseAmount('100.25')).toBe(100.25)
  })

  it('rechaza más de 2 decimales, letras y separadores de miles', () => {
    expect(parseAmount('1,234')).toBeNull()
    expect(parseAmount('abc')).toBeNull()
    expect(parseAmount('1.000,50')).toBeNull()
  })
})

describe('validateAmount', () => {
  it('pide un monto si está vacío', () => {
    expect(validateAmount('  ', 100, 'USD')).toBe('Ingresá un monto')
  })

  it('avisa si el formato no es válido', () => {
    expect(validateAmount('12,345', 100, 'USD')).toBe('Ingresá un monto válido, con hasta 2 decimales')
  })

  it('no acepta 0', () => {
    expect(validateAmount('0', 100, 'USD')).toBe('El monto tiene que ser mayor a 0')
  })

  it('avisa si no alcanza el saldo de esa moneda', () => {
    expect(validateAmount('150', 100, 'USD')).toBe('No tenés saldo suficiente en USD')
  })

  it('sin saldo conocido todavía, no bloquea por saldo', () => {
    expect(validateAmount('150', undefined, 'USD')).toBeUndefined()
  })

  it('un monto válido no tiene error', () => {
    expect(validateAmount('99,99', 100, 'USD')).toBeUndefined()
  })
})
