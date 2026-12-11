import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { failWithoutResponse, respondWith } from '../test/apiMock.ts'
import { Home } from './Home.tsx'

const meResponse = {
  user: { id: '1', firstName: 'Ana', lastName: 'Pérez', email: 'ana@mail.com' },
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
    const adapter = respondWith(200, meResponse)
    renderHome()

    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(adapter.mock.calls[0][0].url).toBe('/auth/me')
  })

  it('si los datos no cargan, avisa el motivo y Reintentar los vuelve a pedir', async () => {
    failWithoutResponse()
    renderHome()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos cargar tu billetera. No pudimos conectarnos con el servidor. Revisá tu conexión.',
    )
    expect(screen.getByText('Hola')).toBeInTheDocument()

    respondWith(200, meResponse)
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Hola, Ana')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('muestra el saldo total, las monedas y las tasas', async () => {
    respondWith(200, meResponse)
    renderHome()

    expect(await screen.findByText('USD 1.000,00')).toBeInTheDocument()
    expect(screen.getByText('Dólar estadounidense')).toBeInTheDocument()
    expect(screen.getByText('Euro')).toBeInTheDocument()
    expect(screen.getByText('Peso argentino')).toBeInTheDocument()
    expect(screen.getByText('1.552,64 ARS')).toBeInTheDocument()
  })

  it('los botones de operar y el historial llevan a sus páginas', async () => {
    respondWith(200, meResponse)
    renderHome()

    expect(await screen.findByRole('link', { name: 'Comprar' })).toHaveAttribute('href', '/trade?from=ARS&to=USD')
    expect(screen.getByRole('link', { name: 'Depositar' })).toHaveAttribute('href', '/deposit')
    expect(screen.getByRole('link', { name: 'Vender' })).toHaveAttribute('href', '/trade?from=USD&to=ARS')
    expect(screen.getByRole('link', { name: 'Intercambiar' })).toHaveAttribute('href', '/trade?from=USD&to=EUR')
    expect(screen.getByRole('link', { name: 'Ver todo el historial' })).toHaveAttribute('href', '/history')
  })

  it('los movimientos de hoy dicen "Hoy" y los anteriores muestran la fecha completa', async () => {
    respondWith(200, meResponse)
    renderHome()

    expect(await screen.findAllByText(/^Hoy \d{2}:\d{2}$/)).toHaveLength(2)
    expect(screen.getByText(/^29\/11\/2026 \d{2}:\d{2}$/)).toBeInTheDocument()
  })
})
