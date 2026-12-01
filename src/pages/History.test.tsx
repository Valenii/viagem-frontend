import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { History } from './History.tsx'

describe('History', () => {
  it('muestra los movimientos de la billetera', async () => {
    render(<History />)

    expect(screen.getByRole('heading', { level: 1, name: 'Historial' })).toBeInTheDocument()
    expect(await screen.findAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Compra')).toBeInTheDocument()
    expect(screen.getByText('Venta')).toBeInTheDocument()
    expect(screen.getByText('Intercambio')).toBeInTheDocument()
  })
})
