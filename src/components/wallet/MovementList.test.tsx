import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Movement } from '../../types/wallet.ts'
import { MovementList } from './MovementList.tsx'

const base = { rate: null, createdAt: '2026-11-29T14:05:00-03:00' }

const movements: Movement[] = [
  { ...base, id: '1', operation: 'buy', from: 'ARS', to: 'USD', amount: 15526.4, converted: 10, rate: 0.000644 },
  { ...base, id: '2', operation: 'deposit', from: null, to: 'USD', amount: 200, converted: 200 },
  {
    ...base,
    id: '3',
    operation: 'transfer_sent',
    from: 'USD',
    to: 'USD',
    amount: 50,
    converted: null,
    recipientEmail: 'juan@mail.com',
  },
  {
    ...base,
    id: '4',
    operation: 'transfer_received',
    from: 'EUR',
    to: 'EUR',
    amount: 30,
    converted: null,
    senderEmail: 'ana@mail.com',
  },
]

describe('MovementList', () => {
  it('muestra un ítem por movimiento con su tipo', () => {
    render(<MovementList movements={movements} />)

    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText('Compra')).toBeInTheDocument()
    expect(screen.getByText('Depósito')).toBeInTheDocument()
    expect(screen.getByText('Transferencia enviada')).toBeInTheDocument()
    expect(screen.getByText('Transferencia recibida')).toBeInTheDocument()
  })

  it('en compra, venta e intercambio muestra el monto que sale y el que entra', () => {
    render(<MovementList movements={movements} />)

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('ARS 15.526,40 → USD 10,00')
  })

  it('el depósito muestra el monto con un más', () => {
    render(<MovementList movements={movements} />)

    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('+ USD 200,00')
  })

  it('las transferencias muestran el monto y el email de la otra persona', () => {
    render(<MovementList movements={movements} />)
    const [, , sent, received] = screen.getAllByRole('listitem')

    expect(sent).toHaveTextContent('USD 50,00 a juan@mail.com')
    expect(received).toHaveTextContent('+ EUR 30,00 de ana@mail.com')
  })
})