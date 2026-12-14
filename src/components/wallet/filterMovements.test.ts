import { describe, expect, it } from 'vitest'
import { sampleMovements as movements } from '../../test/sampleMovements.ts'
import type { Movement } from '../../types/wallet.ts'
import { filterMovements, noFilters } from './filterMovements.ts'

function ids(list: Movement[]) {
  return list.map((movement) => movement.id)
}

describe('filterMovements', () => {
  it('sin filtros devuelve todos los movimientos', () => {
    expect(ids(filterMovements(movements, noFilters))).toEqual(['3', '2', '1'])
  })

  it('por tipo devuelve solo los movimientos de ese tipo', () => {
    expect(ids(filterMovements(movements, { operation: 'sell', currency: 'ALL' }))).toEqual(['2'])
  })

  it('por moneda incluye los movimientos donde la moneda sale o llega', () => {
    expect(ids(filterMovements(movements, { operation: 'ALL', currency: 'USD' }))).toEqual(['3', '1'])
  })

  it('con tipo y moneda a la vez solo deja los que cumplen los dos', () => {
    expect(filterMovements(movements, { operation: 'sell', currency: 'USD' })).toEqual([])
  })

  it('un depósito entra por la moneda a la que llega', () => {
    const deposit: Movement = {
      id: '4',
      operation: 'deposit',
      from: null,
      to: 'ARS',
      amount: 1000,
      converted: 1000,
      rate: null,
      createdAt: '2026-12-01T10:00:00-03:00',
    }

    expect(ids(filterMovements([deposit], { operation: 'ALL', currency: 'ARS' }))).toEqual(['4'])
    expect(filterMovements([deposit], { operation: 'ALL', currency: 'USD' })).toEqual([])
  })
})