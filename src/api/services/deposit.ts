import type { DepositRequest, DepositResult } from '../../types/deposit.ts'
import { apiClient } from '../client.ts'

export async function sendDeposit(request: DepositRequest) {
  const { data } = await apiClient.post<DepositResult>('/wallet/deposit', request)
  return data
}