import type { Currency } from '../../types/money.ts'
import type { Movement, MovementOperation } from '../../types/wallet.ts'

export type MovementFilters = {
  operation: MovementOperation | 'ALL'
  currency: Currency | 'ALL'
}

export const noFilters: MovementFilters = { operation: 'ALL', currency: 'ALL' }

export function filterMovements(movements: Movement[], filters: MovementFilters) {
  return movements.filter((movement) => {
    const matchesOperation = filters.operation === 'ALL' || movement.operation === filters.operation
    const matchesCurrency =
      filters.currency === 'ALL' || movement.from === filters.currency || movement.to === filters.currency
    return matchesOperation && matchesCurrency
  })
}