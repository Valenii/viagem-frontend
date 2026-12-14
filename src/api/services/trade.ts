import type { Currency } from '../../types/money.ts'
import type { TradePreview, TradeRequest, TradeResult } from '../../types/trade.ts'
import { apiClient } from '../client.ts'

export async function getPreview(from: Currency, to: Currency, amount: number) {
  const { data } = await apiClient.get<TradePreview>('/rates/preview', { params: { from, to, amount } })
  return data
}

export async function confirmTrade(request: TradeRequest) {
  const { data } = await apiClient.post<TradeResult>('/transactions', request)
  return data
}
