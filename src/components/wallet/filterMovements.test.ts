import { describe, expect, it } from 'vitest'
import type { Movement } from '../../types/wallet.ts'
import { filterMovements, noFilters } from './filterMovements.ts'

const movements: Movement[] = [
  {
    id: '3',
    type: 'INTERCAMBIO',
    from: { currency: 'USD', amount: '100.00' },
    to: { currency: 'EUR', amount: '90.93' },
    date: '2026-11-30T16:20:00-03:00',
  },
  {
    id: '2',
    type: 'VENTA',
    from: { currency: 'EUR', amount: '20.00' },
    to: { currency: 'ARS', amount: '34151.80' },
    date: '2026-11-30T15:10:00-03:00',
  },
  {
    id: '1',
    type: 'COMPRA',
    from: { currency: 'ARS', amount: '465792.00' },
    to: { currency: 'USD', amount: '300.00' },
    date: '2026-11-29T14:05:00-03:00',
  },
]

function ids(list: Movement[]) {
  return list.map((movement) => movement.id)
}

describe('filterMovements', () => {
  it('sin filtros devuelve todos los movimientos', () => {
    expect(ids(filterMovements(movements, noFilters))).toEqual(['3', '2', '1'])
  })

  it('por tipo devuelve solo los movimientos de ese tipo', () => {
    expect(ids(filterMovements(movements, { type: 'VENTA', currency: 'ALL' }))).toEqual(['2'])
  })

  it('por moneda incluye los movimientos donde la moneda sale o llega', () => {
    expect(ids(filterMovements(movements, { type: 'ALL', currency: 'USD' }))).toEqual(['3', '1'])
  })

  it('con tipo y moneda a la vez solo deja los que cumplen los dos', () => {
    expect(filterMovements(movements, { type: 'VENTA', currency: 'USD' })).toEqual([])
  })
})