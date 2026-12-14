import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { sampleBalances, sampleTransfer } from '../test/sampleWallet.ts'
import { Transfer } from './Transfer.tsx'

const sendTransfer = vi.hoisted(() => vi.fn())
const getBalances = vi.hoisted(() => vi.fn())

vi.mock('../api/services/wallet.ts', () => ({ getBalances }))
vi.mock('../api/services/transfer.ts', () => ({ sendTransfer }))

async function renderTransfer() {
  render(
    <MemoryRouter>
      <Transfer />
    </MemoryRouter>,
  )
  const user = userEvent.setup()
  await screen.findByText('Disponible: USD 654,20')
  return user
}

async function fillForm(user: ReturnType<typeof userEvent.setup>, email: string, amount: string) {
  await user.type(screen.getByLabelText('Email del destinatario'), email)
  await user.type(screen.getByLabelText('Monto'), amount)
}

describe('Transfer', () => {
  beforeEach(() => {
    getBalances.mockResolvedValue(sampleBalances)
    sendTransfer.mockImplementation(sampleTransfer)
  })

  it('muestra el formulario y el saldo disponible', async () => {
    await renderTransfer()

    expect(screen.getByRole('heading', { level: 1, name: 'Transferir' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email del destinatario')).toHaveValue('')
    expect(screen.getByRole('combobox', { name: 'Moneda' })).toHaveTextContent('USD')
    expect(screen.getByText('Disponible: USD 654,20')).toBeInTheDocument()
  })

  it('con email inválido y sin monto muestra los dos errores y no avanza', async () => {
    const user = await renderTransfer()

    await user.type(screen.getByLabelText('Email del destinatario'), 'juan')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByText('Ingresá un email válido')).toBeInTheDocument()
    expect(screen.getByText('Ingresá un monto')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: '¿Estás de acuerdo?' })).not.toBeInTheDocument()
  })

  it('si el monto supera el saldo avisa al salir del campo', async () => {
    const user = await renderTransfer()

    await fillForm(user, 'juan@mail.com', '1000')
    await user.tab()

    expect(screen.getByText(/No tenés saldo suficiente en USD/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Depositar' })).toHaveAttribute('href', '/deposit')
  })

  it('con datos válidos pide confirmación con el monto y el email', async () => {
    const user = await renderTransfer()

    await fillForm(user, 'juan@mail.com', '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))

    expect(screen.getByRole('heading', { name: '¿Estás de acuerdo?' })).toBeInTheDocument()
    expect(screen.getByText('Vas a enviar USD 50,00 a juan@mail.com.')).toBeInTheDocument()
    expect(screen.getByText('No se puede deshacer.')).toBeInTheDocument()
  })

  it('Volver regresa al formulario sin perder lo que se escribió', async () => {
    const user = await renderTransfer()

    await fillForm(user, 'juan@mail.com', '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Volver' }))

    expect(screen.getByLabelText('Email del destinatario')).toHaveValue('juan@mail.com')
    expect(screen.getByLabelText('Monto')).toHaveValue('50')
  })

  it('al confirmar muestra el envío y el saldo nuevo, y deja hacer otra transferencia', async () => {
    const user = await renderTransfer()

    await fillForm(user, 'juan@mail.com', '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar y enviar' }))

    expect(await screen.findByRole('heading', { name: '¡Enviado!' })).toBeInTheDocument()
    expect(screen.getByText('USD 50,00 a juan@mail.com')).toBeInTheDocument()
    expect(screen.getByText('Tu saldo en USD: USD 604,20')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver historial' })).toHaveAttribute('href', '/history')

    await user.click(screen.getByRole('button', { name: 'Hacer otra transferencia' }))

    expect(screen.getByLabelText('Email del destinatario')).toHaveValue('')
    expect(screen.getByLabelText('Monto')).toHaveValue('')
  })

  it('al hacer otra transferencia vuelve a pedir los saldos', async () => {
    getBalances
      .mockResolvedValueOnce(sampleBalances)
      .mockResolvedValueOnce([{ currency: 'USD', amount: 604.2 }])
    const user = await renderTransfer()
    await fillForm(user, 'juan@mail.com', '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar y enviar' }))
    await user.click(await screen.findByRole('button', { name: 'Hacer otra transferencia' }))

    expect(await screen.findByText('Disponible: USD 604,20')).toBeInTheDocument()
  })

  it('si el back falla vuelve al formulario y muestra su mensaje', async () => {
    sendTransfer.mockRejectedValueOnce(new ApiError('No existe un usuario con ese correo electrónico', 404))
    const user = await renderTransfer()

    await fillForm(user, 'juan@mail.com', '50')
    await user.click(screen.getByRole('button', { name: 'Continuar' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar y enviar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No existe un usuario con ese correo electrónico')
    expect(screen.getByLabelText('Email del destinatario')).toHaveValue('juan@mail.com')
  })
})