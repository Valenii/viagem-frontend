import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { getRateHistory, HISTORY_DAYS, type RatePoint } from '../../api/services/rateHistory.ts'
import { useRequest } from '../../hooks/useRequest.ts'
import type { Currency } from '../../types/money.ts'
import { Card } from '../ui/Card.tsx'
import { Loading } from '../ui/Loading.tsx'
import { RetryNotice } from '../ui/RetryNotice.tsx'
import { areaPath, linePath, nearestIndex, niceScale, toPoints, type Point } from './rateChartPath.ts'
import { rateInsight } from './rateInsight.ts'

const pairs: { from: Currency; to: Currency }[] = [
  { from: 'USD', to: 'ARS' },
  { from: 'USD', to: 'EUR' },
  { from: 'EUR', to: 'ARS' },
]

const ranges = [7, HISTORY_DAYS, 90]

const WIDTH = 600
const HEIGHT = 200

const bigRate = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const smallRate = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
const rateFormatter = { format: (value: number) => (Math.abs(value) >= 100 ? bigRate : smallRate).format(value) }
const tickFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 4 })
const shortDate = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' })

function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return shortDate.format(new Date(year, month - 1, day))
}

function percent(value: number, total: number) {
  return `${(value / total) * 100}%`
}

function horizontalAlign(x: number) {
  if (x < WIDTH * 0.2) return 'translate-x-0'
  if (x > WIDTH * 0.8) return '-translate-x-full'
  return '-translate-x-1/2'
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
}: {
  label: string
  options: T[]
  value: T
  onChange: (option: T) => void
  format: (option: T) => string
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-surface-2 p-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            option === value ? 'bg-surface text-main shadow-sm' : 'text-muted hover:text-main'
          }`}
        >
          {format(option)}
        </button>
      ))}
    </div>
  )
}

function Marker({ point, label, below = false }: { point: Point; label: string; below?: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-surface"
        style={{ left: percent(point.x, WIDTH), top: percent(point.y, HEIGHT) }}
      />
      <span
        aria-hidden="true"
        className={`absolute whitespace-nowrap text-[11px] font-semibold text-main ${horizontalAlign(point.x)}`}
        style={{
          left: percent(point.x, WIDTH),
          top: percent(point.y, HEIGHT),
          marginTop: below ? '0.5rem' : '-1.5rem',
        }}
      >
        {label}
      </span>
    </>
  )
}

function Plot({ data, from, to }: { data: RatePoint[]; from: Currency; to: Currency }) {
  const plotRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  const values = data.map((point) => point.rate)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const average = values.reduce((total, value) => total + value, 0) / values.length
  const scale = niceScale(min, max)
  const points = toPoints(values, scale, WIDTH, HEIGHT)
  const yOf = (value: number) => (1 - (value - scale.low) / (scale.high - scale.low)) * HEIGHT
  const minIndex = values.indexOf(min)
  const maxIndex = values.indexOf(max)
  const lastIndex = values.length - 1
  const xLabels = [...new Set([0, Math.round(lastIndex / 3), Math.round((lastIndex * 2) / 3), lastIndex])]

  function handlePointer(event: PointerEvent<HTMLDivElement>) {
    const rect = plotRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    setActive(nearestIndex((event.clientX - rect.left) / rect.width, values.length))
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const step = event.key === 'ArrowLeft' ? -1 : 1
      setActive((current) => Math.min(lastIndex, Math.max(0, (current ?? lastIndex) + (current === null ? 0 : step))))
    }
    if (event.key === 'Escape') setActive(null)
  }

  const activePoint = active === null ? null : points[active]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <div aria-hidden="true" className="relative w-12 shrink-0 text-right text-[11px] text-muted tabular-nums">
          {scale.ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: percent(yOf(tick), HEIGHT) }}>
              {tickFormatter.format(tick)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          tabIndex={0}
          role="group"
          aria-label={`Gráfico de 1 ${from} en ${to}. Usá las flechas para recorrer los días.`}
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setActive(null)}
          onKeyDown={handleKey}
          onBlur={() => setActive(null)}
          className="relative h-52 flex-1 touch-none rounded-md text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`rate-fill-${from}-${to}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            {scale.ticks.map((tick) => (
              <line
                key={tick}
                x1="0"
                x2={WIDTH}
                y1={yOf(tick)}
                y2={yOf(tick)}
                stroke="var(--line)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={areaPath(points, HEIGHT)} fill={`url(#rate-fill-${from}-${to})`} />
            <line
              x1="0"
              x2={WIDTH}
              y1={yOf(average)}
              y2={yOf(average)}
              stroke="var(--muted)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={linePath(points)}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {activePoint && (
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1="0"
                y2={HEIGHT}
                stroke="var(--muted)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          <span
            aria-hidden="true"
            className="absolute right-0 -translate-y-full pb-0.5 text-[11px] text-muted"
            style={{ top: percent(yOf(average), HEIGHT) }}
          >
            Promedio {rateFormatter.format(average)}
          </span>

          <Marker point={points[maxIndex]} label={`Máx. ${rateFormatter.format(max)} · ${formatDate(data[maxIndex].date)}`} />
          {minIndex !== maxIndex && (
            <Marker
              point={points[minIndex]}
              label={`Mín. ${rateFormatter.format(min)} · ${formatDate(data[minIndex].date)}`}
              below
            />
          )}

          {activePoint && active !== null && (
            <>
              <span
                aria-hidden="true"
                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary"
                style={{ left: percent(activePoint.x, WIDTH), top: percent(activePoint.y, HEIGHT) }}
              />
              <div
                className={`pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-glass ${horizontalAlign(activePoint.x)}`}
                style={{ left: percent(activePoint.x, WIDTH) }}
              >
                <p className="font-display text-sm font-bold text-main tabular-nums">
                  1 {from} = {rateFormatter.format(data[active].rate)} {to}
                </p>
                <p className="text-muted">{formatDate(data[active].date)}</p>
              </div>
            </>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="relative mt-3 ml-14 h-4 text-[11px] text-muted">
        {xLabels.map((index) => (
          <span
            key={index}
            className={`absolute whitespace-nowrap ${horizontalAlign(points[index].x)}`}
            style={{ left: percent(points[index].x, WIDTH) }}
          >
            {formatDate(data[index].date)}
          </span>
        ))}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {active === null ? '' : `${formatDate(data[active].date)}: 1 ${from} = ${rateFormatter.format(data[active].rate)} ${to}`}
      </p>
    </div>
  )
}

function History({ from, to, days }: { from: Currency; to: Currency; days: number }) {
  const fetcher = useCallback(() => getRateHistory(from, to, days), [from, to, days])
  const { data, error, retry } = useRequest(fetcher)

  if (error) return <RetryNotice message={error} onRetry={retry} />
  if (!data) {
    return (
      <div className="flex h-72 items-center justify-center">
        <Loading label="Cargando cómo se movió la tasa" />
      </div>
    )
  }

  const insight = rateInsight(
    from,
    to,
    data.map((point) => point.rate),
    days,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-base font-semibold text-main">{insight.headline}</p>
        <p className="text-sm text-muted">{insight.versusAverage}</p>
      </div>

      <Plot data={data} from={from} to={to} />

      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-primary">Ver los datos día por día</summary>
        <div className="mt-2 max-h-60 overflow-auto rounded-lg border border-line">
          <table className="w-full text-left text-sm tabular-nums">
            <thead className="sticky top-0 bg-surface-2 text-xs text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Fecha
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  1 {from} en {to}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map((point) => (
                <tr key={point.date} className="border-t border-line">
                  <td className="px-3 py-1.5">{formatDate(point.date)}</td>
                  <td className="px-3 py-1.5 text-right">{rateFormatter.format(point.rate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  )
}

export function RateChart() {
  const [pairIndex, setPairIndex] = useState(0)
  const [days, setDays] = useState(HISTORY_DAYS)
  const { from, to } = pairs[pairIndex]

  return (
    <Card as="section" className="flex flex-col gap-4 px-6 py-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg">Cómo se movió la tasa</h2>
        <p className="text-sm text-muted">Datos diarios del Banco Central Europeo, vía Frankfurter</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Par de monedas"
          options={pairs.map((_, index) => index)}
          value={pairIndex}
          onChange={setPairIndex}
          format={(index) => `${pairs[index].from} → ${pairs[index].to}`}
        />
        <Segmented label="Período" options={ranges} value={days} onChange={setDays} format={(range) => `${range} días`} />
      </div>
      <History key={`${from}-${to}-${days}`} from={from} to={to} days={days} />
    </Card>
  )
}
