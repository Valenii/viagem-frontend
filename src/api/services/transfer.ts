import type { TransferRequest, TransferResult } from '../../types/transfer.ts'
import { apiClient } from '../client.ts'

export async function sendTransfer(request: TransferRequest) {
  const { data } = await apiClient.post<TransferResult>('/transactions/transfer', request)
  return data
}