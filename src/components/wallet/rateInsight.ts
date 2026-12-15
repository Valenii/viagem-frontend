import type { Currency } from '../../types/money.ts'
import { percentChange } from './rateChartPath.ts'

const currencyNames: Record<Currency, { subject: string; against: string }> = {
  USD: { subject: 'El dólar', against: 'al dólar' },
  EUR: { subject: 'El euro', against: 'al euro' },
  ARS: { subject: 'El peso', against: 'al peso' },
}

const percentFormatter = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export interface RateInsight {
  headline: string
  versusAverage: string
}

export function rateInsight(from: Currency, to: Currency, rates: number[], days: number): RateInsight {
  const first = rates[0]
  const last = rates[rates.length - 1]
  const average = rates.reduce((total, rate) => total + rate, 0) / rates.length
  const change = percentChange(first, last)
  const period = `en ${days} días`

  const headline =
    Math.abs(change) < 0.05
      ? `${currencyNames[from].subject} se mantuvo estable frente ${currencyNames[to].against} ${period}.`
      : `${currencyNames[from].subject} ${change > 0 ? 'subió' : 'bajó'} ${percentFormatter.format(Math.abs(change))} % frente ${currencyNames[to].against} ${period}.`

  const distance = percentChange(average, last)
  const versusAverage =
    Math.abs(distance) < 0.5
      ? `Hoy está cerca del promedio de estos ${days} días.`
      : `Hoy está ${percentFormatter.format(Math.abs(distance))} % ${distance > 0 ? 'por encima' : 'por debajo'} del promedio de estos ${days} días.`

  return { headline, versusAverage }
}
