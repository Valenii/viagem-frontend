import type { Movement, MovementOperation } from '../../types/wallet.ts'
import { Amount } from '../ui/Amount.tsx'
import { formatMovementDate } from './formatMovementDate.ts'

const movementLabels: Record<MovementOperation, string> = {
  buy: 'Compra',
  sell: 'Venta',
  swap: 'Intercambio',
  deposit: 'Depósito',
  transfer_sent: 'Transferencia enviada',
  transfer_received: 'Transferencia recibida',
}

function MovementDetail({ movement }: { movement: Movement }) {
  const amount = <Amount value={String(movement.amount)} currency={movement.from ?? movement.to} size="sm" />

  if (movement.operation === 'deposit') {
    return <span className="text-primary">+ {amount}</span>
  }
  if (movement.operation === 'transfer_sent') {
    return (
      <>
        {amount} a <span className="break-all font-normal text-muted">{movement.recipientEmail}</span>
      </>
    )
  }
  if (movement.operation === 'transfer_received') {
    return (
      <>
        <span className="text-primary">+ {amount}</span> de{' '}
        <span className="break-all font-normal text-muted">{movement.senderEmail}</span>
      </>
    )
  }
  return (
    <>
      {amount}
      {' → '}
      <span className="text-primary">
        <Amount value={String(movement.converted ?? 0)} currency={movement.to} size="sm" />
      </span>
    </>
  )
}

export interface MovementListProps {
  movements: Movement[]
}

export function MovementList({ movements }: MovementListProps) {
  return (
    <ul className="flex flex-col">
      {movements.map((movement) => (
        <li key={movement.id} className="flex min-w-0 flex-col gap-1.5 border-b border-line py-3 last:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-on-primary-soft">
              {movementLabels[movement.operation]}
            </span>
            <span className="shrink-0 text-sm text-muted">{formatMovementDate(movement.createdAt)}</span>
          </div>
          <span className="text-sm font-semibold">
            <MovementDetail movement={movement} />
          </span>
        </li>
      ))}
    </ul>
  )
}