import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { sampleBalances, sampleDeposit } from '../test/sampleWallet.ts'
import { Deposit } from './Deposit.tsx'

const sendDeposit = vi.hoisted(() => vi.fn())
const getBalances = vi.hoisted(() => vi.fn())

vi.mock('../api/services/wallet.ts', () => ({ getBalances }))
vi.mock('../api/services/deposit.ts', () => ({ sendDeposit }))

async function renderDeposit() {
  render(
    <MemoryRouter>
      <Deposit />
    </MemoryRouter>,
  )
  const user = userEvent.setup()
  await screen.findByText('Tu saldo en USD: USD 654,20')
  return user
}

describe('Deposit', () => {
  beforeEach(() => {
    getBalances.mockResolvedValue(sampleBalances)
    sendDeposit.mockImplementation(sampleDeposit)
  })

  it('muestra el formulario con USD, el saldo y el aviso de plata de prueba', async () => {
    await renderDeposit()

    expect(screen.getByRole('heading', { name: 'Depositar' })).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Moneda' })).toHaveTextContent('USD')
    expect(screen.getByText('Es plata de prueba: no se cobra nada.')).toBeInTheDocument()
  })

  it('al cambiar la moneda muestra el saldo de esa moneda', async () => {
    const user = await renderDeposit()

    await user.click(screen.getByRole('combobox', { name: 'Moneda' }))
    await user.click(screen.getByRole('option', { name: /^EUR/ }))

    expect(screen.getByText('Tu saldo en EUR: EUR 252,78')).toBeInTheDocument()
  })

  it('sin monto o con un monto inválido no avanza y avisa', async () => {
    const user = await renderDeposit()

    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Ingresá un monto')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Monto'), '10,123')
    expect(screen.getByText('Ingresá un monto válido, con hasta 2 decimales')).toBeInTheDocument()
    expect(screen.queryByText('¿Estás de acuerdo?')).not.toBeInTheDocument()
  })

  it('pregunta "¿Estás de acuerdo?" con el saldo final y se puede volver', async () => {
    const user = await renderDeposit()

    await user.type(screen.getByLabelText('Monto'), '200')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: '¿Estás de acuerdo?' })).toBeInTheDocument()
    expect(screen.getByText(/Vas a cargar/)).toHaveTextContent('Vas a cargar USD 200,00 en tu billetera.')
    expect(screen.getByText('Tu saldo en USD va a quedar en USD 854,20.')).toBeInTheDocument()
    expect(sendDeposit).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Volver' }))
    expect(screen.getByLabelText('Monto')).toHaveValue('200')
  })

  it('al confirmar deposita y muestra el saldo nuevo con sus links', async () => {
    const user = await renderDeposit()

    await user.type(screen.getByLabelText('Monto'), '200')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar y depositar' }))

    expect(await screen.findByRole('heading', { name: '¡Listo!' })).toBeInTheDocument()
    expect(sendDeposit).toHaveBeenCalledWith({ currency: 'USD', amount: 200 })
    expect(screen.getByText('Cargaste USD 200,00')).toBeInTheDocument()
    expect(screen.getByText('Tu saldo en USD: USD 854,20')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a operar' })).toHaveAttribute('href', '/trade')
    expect(screen.getByRole('link', { name: 'Ver historial' })).toHaveAttribute('href', '/history')
  })

  it('si el depósito falla vuelve al formulario con el mensaje del back', async () => {
    sendDeposit.mockRejectedValueOnce(new ApiError('Saldo de la moneda no encontrado', 404))
    const user = await renderDeposit()

    await user.type(screen.getByLabelText('Monto'), '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar y depositar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Saldo de la moneda no encontrado')
    expect(screen.getByLabelText('Monto')).toHaveValue('50')
  })
})