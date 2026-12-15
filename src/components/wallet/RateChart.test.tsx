import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/errors.ts'
import { getRateHistory } from '../../api/services/rateHistory.ts'
import { RateChart } from './RateChart.tsx'

vi.mock('../../api/services/rateHistory.ts', () => ({
  HISTORY_DAYS: 30,
  getRateHistory: vi.fn(),
}))

const historyMock = vi.mocked(getRateHistory)

const points = [
  { date: '2026-11-15', rate: 1500 },
  { date: '2026-11-30', rate: 1560 },
  { date: '2026-12-15', rate: 1650 },
]

describe('RateChart', () => {
  beforeEach(() => {
    historyMock.mockReset()
  })

  it('cuenta en palabras cuánto subió y cómo está frente al promedio', async () => {
    historyMock.mockResolvedValue(points)
    render(<RateChart />)

    expect(await screen.findByText('El dólar subió 10,0 % frente al peso en 30 días.')).toBeInTheDocument()
    expect(screen.getByText('Hoy está 5,1 % por encima del promedio de estos 30 días.')).toBeInTheDocument()
    expect(historyMock).toHaveBeenCalledWith('USD', 'ARS', 30)
  })

  it('marca el máximo, el mínimo y el promedio en el gráfico', async () => {
    historyMock.mockResolvedValue(points)
    render(<RateChart />)

    expect(await screen.findByText(/Máx\. 1\.650,00/)).toBeInTheDocument()
    expect(screen.getByText(/Mín\. 1\.500,00/)).toBeInTheDocument()
    expect(screen.getByText('Promedio 1.570,00')).toBeInTheDocument()
  })

  it('con las flechas del teclado muestra el valor de cada día', async () => {
    historyMock.mockResolvedValue(points)
    render(<RateChart />)
    const plot = await screen.findByRole('group', { name: /Gráfico de 1 USD en ARS/ })

    fireEvent.keyDown(plot, { key: 'ArrowLeft' })
    expect(screen.getByRole('status')).toHaveTextContent('15 dic: 1 USD = 1.650,00 ARS')

    fireEvent.keyDown(plot, { key: 'ArrowLeft' })
    expect(screen.getByRole('status')).toHaveTextContent('30 nov: 1 USD = 1.560,00 ARS')
  })

  it('al elegir otro par o período pide ese historial', async () => {
    historyMock.mockResolvedValue(points)
    const user = userEvent.setup()
    render(<RateChart />)
    await screen.findByText('El dólar subió 10,0 % frente al peso en 30 días.')

    await user.click(screen.getByRole('button', { name: 'EUR → ARS' }))
    expect(historyMock).toHaveBeenLastCalledWith('EUR', 'ARS', 30)
    expect(await screen.findByText('El euro subió 10,0 % frente al peso en 30 días.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '90 días' }))
    expect(historyMock).toHaveBeenLastCalledWith('EUR', 'ARS', 90)
    expect(screen.getByRole('button', { name: '90 días' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('tiene los datos día por día en una tabla', async () => {
    historyMock.mockResolvedValue(points)
    render(<RateChart />)

    await screen.findByText('Ver los datos día por día')
    expect(screen.getAllByRole('row')).toHaveLength(points.length + 1)
  })

  it('si no se pudo traer el historial avisa y Reintentar vuelve a pedirlo', async () => {
    historyMock.mockRejectedValue(new ApiError('No pudimos traer cómo se movió la tasa. Probá de nuevo en un rato.', null))
    const user = userEvent.setup()
    render(<RateChart />)

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos traer cómo se movió la tasa.')

    historyMock.mockResolvedValue(points)
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('El dólar subió 10,0 % frente al peso en 30 días.')).toBeInTheDocument()
  })
})
