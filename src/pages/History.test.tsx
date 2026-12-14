import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { sampleMovements } from '../test/sampleMovements.ts'
import { History } from './History.tsx'

const getMovements = vi.hoisted(() => vi.fn())

vi.mock('../api/services/wallet.ts', () => ({ getMovements }))

async function choose(label: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: label }))
  await userEvent.click(screen.getByRole('option', { name: new RegExp(`^${option}`) }))
}

describe('History', () => {
  beforeEach(() => {
    getMovements.mockResolvedValue(sampleMovements)
  })

  it('muestra los movimientos de la billetera', async () => {
    render(<History />)

    expect(screen.getByRole('heading', { level: 1, name: 'Historial' })).toBeInTheDocument()
    expect(await screen.findAllByRole('listitem')).toHaveLength(3)
    const list = screen.getByRole('list')
    expect(within(list).getByText('Compra')).toBeInTheDocument()
    expect(within(list).getByText('Venta')).toBeInTheDocument()
    expect(within(list).getByText('Intercambio')).toBeInTheDocument()
  })

  it('si los movimientos no cargan, avisa el motivo y Reintentar los vuelve a pedir', async () => {
    const error = new ApiError('Tuvimos un problema en el servidor. Probá de nuevo en unos minutos.', 500)
    getMovements.mockRejectedValueOnce(error).mockRejectedValueOnce(error)
    render(<History />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos cargar tus movimientos. Tuvimos un problema en el servidor. Probá de nuevo en unos minutos.',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findAllByRole('listitem')).toHaveLength(3)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('filtrando por tipo Venta muestra solo la venta', async () => {
    render(<History />)
    await screen.findAllByRole('listitem')

    await choose('Tipo de operación', 'Venta')

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(within(screen.getByRole('list')).getByText('Venta')).toBeInTheDocument()
  })

  it('filtrando por moneda USD muestra los movimientos donde sale o llega USD', async () => {
    render(<History />)
    await screen.findAllByRole('listitem')

    await choose('Moneda', 'USD')

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('si ningún movimiento coincide avisa y Limpiar filtros vuelve a mostrar todos', async () => {
    render(<History />)
    await screen.findAllByRole('listitem')

    await choose('Tipo de operación', 'Venta')
    await choose('Moneda', 'USD')

    expect(screen.getByText('No hay movimientos con estos filtros.')).toBeInTheDocument()
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('si no hay movimientos avisa y no muestra los filtros', async () => {
    getMovements.mockResolvedValueOnce([])
    render(<History />)

    expect(await screen.findByText('Todavía no hiciste operaciones.')).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Tipo de operación' })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Moneda' })).not.toBeInTheDocument()
  })

  it('muestra depósitos y transferencias y se pueden filtrar', async () => {
    getMovements.mockResolvedValueOnce([
      ...sampleMovements,
      {
        id: '4',
        operation: 'deposit',
        from: null,
        to: 'USD',
        amount: 200,
        converted: 200,
        rate: null,
        createdAt: '2026-11-28T10:00:00-03:00',
      },
      {
        id: '5',
        operation: 'transfer_sent',
        from: 'USD',
        to: 'USD',
        amount: 50,
        converted: null,
        rate: null,
        createdAt: '2026-11-27T10:00:00-03:00',
        recipientEmail: 'juan@mail.com',
      },
    ])
    render(<History />)
    expect(await screen.findAllByRole('listitem')).toHaveLength(5)

    await choose('Tipo de operación', 'Depósito')

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('listitem')).toHaveTextContent('+ USD 200,00')
  })
})