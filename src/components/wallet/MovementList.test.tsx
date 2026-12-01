import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Movement } from '../../types/wallet.ts'
import { MovementList } from './MovementList.tsx'

const movements: Movement[] = [
  {
    id: '1',
    type: 'COMPRA',
    from: { currency: 'ARS', amount: '15526.40' },
    to: { currency: 'USD', amount: '10.00' },
    date: '2026-11-29T14:05:00-03:00',
  },
  {
    id: '2',
    type: 'INTERCAMBIO',
    from: { currency: 'USD', amount: '100.00' },
    to: { currency: 'EUR', amount: '90.93' },
    date: '2026-11-28T10:00:00-03:00',
  },
]

describe('MovementList', () => {
  it('muestra un ítem por movimiento con su tipo', () => {
    render(<MovementList movements={movements} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Compra')).toBeInTheDocument()
    expect(screen.getByText('Intercambio')).toBeInTheDocument()
  })

  it('muestra el monto que sale y el que entra', () => {
    render(<MovementList movements={movements} />)

    expect(screen.getByText('ARS 15.526,40')).toBeInTheDocument()
    expect(screen.getByText('USD 10,00')).toBeInTheDocument()
  })
})
