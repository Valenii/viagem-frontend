import { describe, expect, it } from 'vitest'
import { operationOf } from './operation.ts'

describe('operationOf', () => {
  it('pagar con pesos es una compra', () => {
    expect(operationOf('ARS', 'USD')).toBe('buy')
    expect(operationOf('ARS', 'EUR')).toBe('buy')
  })

  it('recibir pesos es una venta', () => {
    expect(operationOf('USD', 'ARS')).toBe('sell')
    expect(operationOf('EUR', 'ARS')).toBe('sell')
  })

  it('entre dólares y euros es un intercambio', () => {
    expect(operationOf('USD', 'EUR')).toBe('swap')
    expect(operationOf('EUR', 'USD')).toBe('swap')
  })
})
