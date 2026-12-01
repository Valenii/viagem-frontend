import type { Movement, MovementType } from '../../types/wallet.ts'
import { Amount } from '../ui/Amount.tsx'
import { formatMovementDate } from './formatMovementDate.ts'

const movementLabels: Record<MovementType, string> = {
  COMPRA: 'Compra',
  VENTA: 'Venta',
  INTERCAMBIO: 'Intercambio',
}

export interface MovementListProps {
  movements: Movement[]
}

export function MovementList({ movements }: MovementListProps) {
  return (
    <ul className="flex flex-col">
      {movements.map((movement) => (
        <li key={movement.id} className="flex flex-col gap-1.5 border-b border-line py-3 last:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-on-primary-soft">
              {movementLabels[movement.type]}
            </span>
            <span className="text-sm text-muted">{formatMovementDate(movement.date)}</span>
          </div>
          <span className="text-sm font-semibold">
            <Amount value={movement.from.amount} currency={movement.from.currency} size="sm" />
            {' → '}
            <span className="text-primary">
              <Amount value={movement.to.amount} currency={movement.to.currency} size="sm" />
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
