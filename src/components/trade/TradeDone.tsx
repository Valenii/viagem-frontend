import type { TradeResult } from '../../types/trade.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Card } from '../ui/Card.tsx'
import { formatMoney } from '../ui/formatMoney.ts'
import { operationLabels } from './operation.ts'

export interface TradeDoneProps {
  result: TradeResult
  onAgain: () => void
}

export function TradeDone({ result, onAgain }: TradeDoneProps) {
  const { transaction } = result

  return (
    <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl">¡Listo!</h2>
        <p className="text-muted">{operationLabels[transaction.operation]} realizada</p>
      </div>
      <p className="text-lg font-semibold tabular-nums">
        {formatMoney(transaction.amount, transaction.from)} → {formatMoney(transaction.converted, transaction.to)}
      </p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink to="/history" variant="secondary">
          Ver historial
        </ButtonLink>
        <Button onClick={onAgain}>Hacer otra operación</Button>
      </div>
    </Card>
  )
}
