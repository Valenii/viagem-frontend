import type { TradePreview } from '../../types/trade.ts'

const rateFormatter = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

const timeFormatter = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const sourceNames: Record<string, string> = {
  frankfurter: 'Frankfurter',
  'exchangerate-api': 'ExchangeRate-API',
}

function rateText(preview: TradePreview) {
  if (preview.rate >= 1) {
    return `1 ${preview.from} = ${rateFormatter.format(preview.rate)} ${preview.to}`
  }
  return `1 ${preview.to} = ${rateFormatter.format(1 / preview.rate)} ${preview.from}`
}

export function TradeDetail({ preview }: { preview: TradePreview }) {
  const source = sourceNames[preview.source] ?? preview.source

  return (
    <dl className="flex flex-col gap-2 rounded-xl border border-line bg-page px-4 py-3 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-muted">Tasa</dt>
        <dd className="font-semibold tabular-nums">{rateText(preview)}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-muted">Comisión</dt>
        <dd className="font-semibold tabular-nums">0,00</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-muted">Fuente</dt>
        <dd>
          Tasa de {source} · actualizada {timeFormatter.format(new Date(preview.updatedAt))}
        </dd>
      </div>
    </dl>
  )
}
