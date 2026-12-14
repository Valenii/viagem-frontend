import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { sampleBalances, sampleConfirmTrade, samplePreview } from '../test/sampleWallet.ts'
import { Trade } from './Trade.tsx'

const confirmTrade = vi.hoisted(() => vi.fn())
const getBalances = vi.hoisted(() => vi.fn())
const getPreview = vi.hoisted(() => vi.fn())

vi.mock('../api/services/wallet.ts', () => ({ getBalances }))
vi.mock('../api/services/trade.ts', () => ({ getPreview, confirmTrade }))

function renderTrade(search = '') {
  render(
    <MemoryRouter initialEntries={[`/trade${search}`]}>
      <Trade />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

async function typeAmount(user: ReturnType<typeof userEvent.setup>, amount: string) {
  await user.type(screen.getByLabelText('Pagás'), amount)
}

describe('Trade', () => {
  beforeEach(() => {
    getBalances.mockResolvedValue(sampleBalances)
    getPreview.mockImplementation(samplePreview)
    confirmTrade.mockImplementation(sampleConfirmTrade)
  })

  it('sin monedas en la dirección arranca como compra de dólares con pesos', async () => {
    renderTrade()

    expect(screen.getByRole('heading', { level: 1, name: 'Operar' })).toBeInTheDocument()
    expect(screen.getByText('Compra')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Moneda que pagás' })).toHaveTextContent('ARS')
    expect(screen.getByRole('combobox', { name: 'Moneda que recibís' })).toHaveTextContent('USD')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled()
  })

  it('toma las monedas de la dirección y muestra el saldo disponible', async () => {
    renderTrade('?from=USD&to=ARS')

    expect(screen.getByText('Venta')).toBeInTheDocument()
    expect(await screen.findByText('Disponible: USD 654,20')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument()
  })

  it('al escribir un monto muestra cuánto recibís, la tasa, la comisión y la fuente', async () => {
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')

    await typeAmount(user, '100')

    expect(await screen.findByText('155.264,00')).toBeInTheDocument()
    expect(screen.getByText('1 USD = 1.552,64 ARS')).toBeInTheDocument()
    expect(screen.getByText('0,00')).toBeInTheDocument()
    expect(screen.getByText(/Tasa de Frankfurter/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeEnabled()
  })

  it('una tasa menor a 1 se muestra al revés para que se lea fácil', async () => {
    const user = renderTrade('?from=ARS&to=USD')
    await screen.findByText(/Disponible: ARS/)

    await typeAmount(user, '1552,64')

    expect(await screen.findByText('1,00')).toBeInTheDocument()
    expect(screen.getByText('1 USD = 1.552,64 ARS')).toBeInTheDocument()
  })

  it('avisa si el monto no es válido o no alcanza el saldo', async () => {
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')

    await typeAmount(user, '12,345')
    expect(screen.getByText('Ingresá un monto válido, con hasta 2 decimales')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Pagás'))
    await typeAmount(user, '1000')
    expect(screen.getByText(/No tenés saldo suficiente en USD/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Depositar' })).toHaveAttribute('href', '/deposit')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled()
  })

  it('el botón de invertir cambia las monedas de lugar', async () => {
    const user = renderTrade('?from=USD&to=ARS')

    await user.click(screen.getByRole('button', { name: 'Invertir monedas' }))

    expect(screen.getByRole('combobox', { name: 'Moneda que pagás' })).toHaveTextContent('ARS')
    expect(screen.getByRole('combobox', { name: 'Moneda que recibís' })).toHaveTextContent('USD')
    expect(screen.getByText('Compra')).toBeInTheDocument()
  })

  it('elegir la misma moneda de los dos lados las intercambia', async () => {
    const user = renderTrade('?from=USD&to=EUR')

    await user.click(screen.getByRole('combobox', { name: 'Moneda que recibís' }))
    await user.click(screen.getByRole('option', { name: /^USD/ }))

    expect(screen.getByRole('combobox', { name: 'Moneda que pagás' })).toHaveTextContent('EUR')
    expect(screen.getByRole('combobox', { name: 'Moneda que recibís' })).toHaveTextContent('USD')
  })

  it('confirmar muestra el resumen y deja hacer otra operación', async () => {
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')
    await typeAmount(user, '100')
    await screen.findByText('155.264,00')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: '¿Estás de acuerdo?' })).toBeInTheDocument()
    expect(screen.getByText(/Vas a vender/)).toHaveTextContent('Vas a vender USD 100,00 y recibir ARS 155.264,00.')

    await user.click(screen.getByRole('button', { name: 'Confirmar venta' }))

    expect(await screen.findByRole('heading', { name: '¡Listo!' })).toBeInTheDocument()
    expect(screen.getByText('Venta realizada')).toBeInTheDocument()
    expect(screen.getByText('USD 100,00 → ARS 155.264,00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver historial' })).toHaveAttribute('href', '/history')

    await user.click(screen.getByRole('button', { name: 'Hacer otra operación' }))
    expect(screen.getByLabelText('Pagás')).toHaveValue('')
  })

  it('al hacer otra operación vuelve a pedir los saldos', async () => {
    getBalances.mockResolvedValueOnce(sampleBalances).mockResolvedValueOnce([
      { currency: 'USD', amount: 554.2 },
      { currency: 'ARS', amount: 260528 },
    ])
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')
    await typeAmount(user, '100')
    await screen.findByText('155.264,00')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar venta' }))
    await user.click(await screen.findByRole('button', { name: 'Hacer otra operación' }))

    expect(await screen.findByText('Disponible: USD 554,20')).toBeInTheDocument()
  })

  it('si la tasa cambió, muestra la nueva vista previa para confirmar de nuevo', async () => {
    const newPreview = {
      from: 'USD',
      to: 'ARS',
      rate: 1500,
      source: 'frankfurter',
      updatedAt: '2026-12-09T16:30:00.000Z',
      amount: 100,
      converted: 150000,
    }
    confirmTrade.mockRejectedValueOnce(
      new ApiError('La tasa cambió.', 409, { error: 'La tasa cambió.', preview: newPreview }),
    )
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')
    await typeAmount(user, '100')
    await screen.findByText('155.264,00')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar venta' }))

    expect(
      await screen.findByText('La tasa cambió. Revisá la nueva vista previa y confirmá de nuevo.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '¿Estás de acuerdo?' })).toBeInTheDocument()
    expect(screen.getByText('ARS 150.000,00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmar venta' })).toBeEnabled()
  })

  it('si confirmar falla, muestra el mensaje del error', async () => {
    confirmTrade.mockRejectedValueOnce(new ApiError('No tenés saldo suficiente en USD', 400))
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')
    await typeAmount(user, '100')
    await screen.findByText('155.264,00')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar venta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No tenés saldo suficiente en USD')
    expect(screen.getByLabelText('Pagás')).toHaveValue('100')
  })

  it('antes de confirmar pregunta si estás de acuerdo, y Volver deja seguir editando', async () => {
    const user = renderTrade('?from=USD&to=ARS')
    await screen.findByText('Disponible: USD 654,20')
    await typeAmount(user, '100')
    await screen.findByText('155.264,00')

    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: '¿Estás de acuerdo?' })).toBeInTheDocument()
    expect(confirmTrade).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Volver' }))

    expect(screen.getByLabelText('Pagás')).toHaveValue('100')
    expect(screen.queryByRole('heading', { name: '¿Estás de acuerdo?' })).not.toBeInTheDocument()
  })
})