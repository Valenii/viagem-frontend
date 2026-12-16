import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failWithoutResponse, respondByUrl } from '../test/apiMock.ts'
import { Home } from './Home.tsx'

vi.mock('../api/services/rateHistory.ts', () => ({
  HISTORY_DAYS: 30,
  getRateHistory: vi.fn(async () => [
    { date: '2026-11-15', rate: 1546.54 },
    { date: '2026-12-15', rate: 1629.45 },
  ]),
}))

const meResponse = {
  user: { id: '1', firstName: 'Ana', lastName: 'Pérez', email: 'ana@mail.com' },
}

const movements = [
  {
    id: '3',
    operation: 'deposit',
    from: null,
    to: 'USD',
    amount: 200,
    converted: 200,
    rate: null,
    createdAt: '2026-11-30T16:20:00-03:00',
  },
  {
    id: '2',
    operation: 'transfer_sent',
    from: 'USD',
    to: 'USD',
    amount: 50,
    converted: null,
    rate: null,
    createdAt: '2026-11-30T15:10:00-03:00',
    recipientEmail: 'juan@mail.com',
  },
  {
    id: '1',
    operation: 'buy',
    from: 'ARS',
    to: 'USD',
    amount: 155264,
    converted: 100,
    rate: 0.0006440643,
    createdAt: '2026-11-29T14:05:00-03:00',
  },
]

function respondWithWallet(transactions: unknown[] = movements) {
  respondByUrl({
    '/auth/me': meResponse,
    '/wallet': {
      wallet: {
        id: '1',
        balances: [
          { currency: 'ARS', amount: 0 },
          { currency: 'EUR', amount: 450 },
          { currency: 'USD', amount: 500 },
        ],
      },
    },
    '/transactions': { transactions, total: transactions.length },
    '/rates?from=USD&to=ARS': { rate: 1552.64 },
    '/rates?from=EUR&to=ARS': { rate: 1707.59 },
    '/rates?from=USD&to=EUR': { rate: 0.9 },
  })
}

function renderHome() {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  )
}

describe('Home', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-11-30T18:00:00-03:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('saluda con el nombre que devuelve /auth/me', async () => {
    respondWithWallet()
    renderHome()

    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
  })

  it('si los datos no cargan, avisa el motivo y Reintentar los vuelve a pedir', async () => {
    failWithoutResponse()
    renderHome()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos cargar tu billetera. No pudimos conectarnos con el servidor. Revisá tu conexión.',
    )
    expect(screen.getByText('Hola')).toBeInTheDocument()

    respondWithWallet()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('muestra el saldo total, las monedas y las tasas', async () => {
    respondWithWallet()
    renderHome()

    expect(await screen.findByText('USD 1.000,00')).toBeInTheDocument()
    expect(screen.getByText('Dólar estadounidense')).toBeInTheDocument()
    expect(screen.getByText('Euro')).toBeInTheDocument()
    expect(screen.getByText('Peso argentino')).toBeInTheDocument()
    expect(screen.getByText('1.552,64 ARS')).toBeInTheDocument()
  })

  it('los botones de operar y el historial llevan a sus páginas', async () => {
    respondWithWallet()
    renderHome()

    expect(await screen.findByRole('link', { name: 'Comprar' })).toHaveAttribute('href', '/trade?from=ARS&to=USD')
    expect(screen.getByRole('link', { name: 'Depositar' })).toHaveAttribute('href', '/deposit')
    expect(screen.getByRole('link', { name: 'Vender' })).toHaveAttribute('href', '/trade?from=USD&to=ARS')
    expect(screen.getByRole('link', { name: 'Intercambiar' })).toHaveAttribute('href', '/trade?from=USD&to=EUR')
    expect(screen.getByRole('link', { name: 'Ver todo el historial' })).toHaveAttribute('href', '/history')
  })

  it('muestra los últimos movimientos de cada tipo', async () => {
    respondWithWallet()
    renderHome()

    const items = await screen.findAllByRole('listitem')
    const texts = items.map((item) => item.textContent)
    expect(texts.some((text) => text?.includes('+ USD 200,00'))).toBe(true)
    expect(texts.some((text) => text?.includes('USD 50,00 a juan@mail.com'))).toBe(true)
    expect(texts.some((text) => text?.includes('ARS 155.264,00 → USD 100,00'))).toBe(true)
  })

  it('los movimientos de hoy dicen "Hoy" y los anteriores muestran la fecha completa', async () => {
    respondWithWallet()
    renderHome()

    expect(await screen.findAllByText(/^Hoy \d{2}:\d{2}$/)).toHaveLength(2)
    expect(screen.getByText(/^29\/11\/2026 \d{2}:\d{2}$/)).toBeInTheDocument()
  })

  it('sin movimientos avisa que todavía no hiciste operaciones', async () => {
    respondWithWallet([])
    renderHome()

    expect(await screen.findByText('Todavía no hiciste operaciones.')).toBeInTheDocument()
  })
})