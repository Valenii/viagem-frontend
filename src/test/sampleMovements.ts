import type { Movement } from '../types/wallet.ts'

export const sampleMovements: Movement[] = [
  {
    id: '3',
    operation: 'swap',
    from: 'USD',
    to: 'EUR',
    amount: 100,
    converted: 90.93,
    rate: 0.9093,
    createdAt: '2026-11-30T16:20:00-03:00',
  },
  {
    id: '2',
    operation: 'sell',
    from: 'EUR',
    to: 'ARS',
    amount: 20,
    converted: 34151.8,
    rate: 1707.59,
    createdAt: '2026-11-30T15:10:00-03:00',
  },
  {
    id: '1',
    operation: 'buy',
    from: 'ARS',
    to: 'USD',
    amount: 465792,
    converted: 300,
    rate: 0.0006440643,
    createdAt: '2026-11-29T14:05:00-03:00',
  },
]