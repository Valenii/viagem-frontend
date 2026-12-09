import type { Currency } from '../../types/money.ts'
import type { Movement, MovementType } from '../../types/wallet.ts'

export type MovementFilters = {
  type: MovementType | 'ALL'
  currency: Currency | 'ALL'
}

export const noFilters: MovementFilters = { type: 'ALL', currency: 'ALL' }

export function filterMovements(movements: Movement[], filters: MovementFilters) {
  return movements.filter((movement) => {
    const matchesType = filters.type === 'ALL' || movement.type === filters.type
    const matchesCurrency =
      filters.currency === 'ALL' ||
      movement.from.currency === filters.currency ||
      movement.to.currency === filters.currency
    return matchesType && matchesCurrency
  })
}