import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { History } from './History.tsx'

const getWalletSummary = vi.hoisted(() => vi.fn())

vi.mock('../api/services/wallet.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/services/wallet.ts')>()
  getWalletSummary.mockImplementation(actual.getWalletSummary)
  return { getWalletSummary }
})

async function choose(label: string, option: string) {
  await userEvent.click(screen.getByRole('combobox', { name: label }))
  await userEvent.click(screen.getByRole('option', { name: new RegExp(`^${option}`) }))
}

describe('History', () => {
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
    getWalletSummary.mockRejectedValueOnce(error).mockRejectedValueOnce(error)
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
    getWalletSummary.mockResolvedValueOnce({ totalUsd: '0.00', balances: [], movements: [], rates: [] })
    render(<History />)

    expect(await screen.findByText('Todavía no hiciste operaciones.')).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Tipo de operación' })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: 'Moneda' })).not.toBeInTheDocument()
  })
})