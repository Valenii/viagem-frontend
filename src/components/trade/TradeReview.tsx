import type { TradePreview } from '../../types/trade.ts'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'
import { Loading } from '../ui/Loading.tsx'
import { Notice } from '../ui/Notice.tsx'
import { formatMoney } from '../ui/formatMoney.ts'
import { TradeDetail } from './TradeDetail.tsx'
import { confirmLabels, operationOf } from './operation.ts'

const actionVerbs = {
  buy: 'comprar',
  sell: 'vender',
  swap: 'intercambiar',
} as const

export interface TradeReviewProps {
  preview: TradePreview
  confirming: boolean
  rateChanged: boolean
  onConfirm: () => void
  onBack: () => void
}

export function TradeReview({ preview, confirming, rateChanged, onConfirm, onBack }: TradeReviewProps) {
  const operation = operationOf(preview.from, preview.to)

  return (
    <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
      <h2 className="text-2xl">¿Estás de acuerdo?</h2>
      <p>
        Vas a {actionVerbs[operation]}{' '}
        <strong className="tabular-nums">{formatMoney(preview.amount, preview.from)}</strong> y recibir{' '}
        <strong className="tabular-nums">{formatMoney(preview.converted, preview.to)}</strong>.
      </p>
      <TradeDetail preview={preview} />
      {rateChanged && <Notice>La tasa cambió. Revisá la nueva vista previa y confirmá de nuevo.</Notice>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button variant="accent" size="lg" fullWidth onClick={onConfirm} disabled={confirming}>
          {confirming ? <Loading size="sm" label="Confirmando" /> : confirmLabels[operation]}
        </Button>
        <Button variant="secondary" size="lg" fullWidth onClick={onBack} disabled={confirming}>
          Volver
        </Button>
      </div>
    </Card>
  )
}
