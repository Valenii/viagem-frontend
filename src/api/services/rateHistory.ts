import axios from 'axios'
import type { Currency } from '../../types/money.ts'
import { ApiError } from '../errors.ts'

export interface RatePoint {
  date: string
  rate: number
}

interface FrankfurterRate {
  date: string
  base: string
  quote: string
  rate: number
}

export const HISTORY_DAYS = 30

const HISTORY_ERROR = 'No pudimos traer cómo se movió la tasa. Probá de nuevo en un rato.'

export const rateHistoryClient = axios.create({
  baseURL: 'https://api.frankfurter.dev/v2',
  timeout: 10000,
})

function toIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export async function getRateHistory(
  from: Currency,
  to: Currency,
  days = HISTORY_DAYS,
  today = new Date(),
): Promise<RatePoint[]> {
  const start = new Date(today)
  start.setDate(start.getDate() - days)

  try {
    const { data } = await rateHistoryClient.get<FrankfurterRate[]>('/rates', {
      params: { base: from, quotes: to, from: toIsoDate(start), to: toIsoDate(today) },
    })
    const points = data
      .filter((item) => item.quote === to && Number.isFinite(item.rate))
      .map((item) => ({ date: item.date, rate: item.rate }))
    if (points.length < 2) throw new ApiError(HISTORY_ERROR, null)
    return points
  } catch {
    throw new ApiError(HISTORY_ERROR, null)
  }
}
