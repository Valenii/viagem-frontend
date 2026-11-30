import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthProvider.tsx'
import { Landing } from './Landing.tsx'

function renderLanding({ loggedIn }: { loggedIn: boolean }) {
  if (loggedIn) {
    localStorage.setItem('viagem-token', 'token-de-prueba')
  }
  render(
    <MemoryRouter>
      <AuthProvider>
        <Landing />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Landing', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('muestra el título y las secciones', () => {
    renderLanding({ loggedIn: false })

    expect(
      screen.getByRole('heading', { level: 1, name: 'Viajá con tu plata, en la moneda que necesites' }),
    ).toBeInTheDocument()
    for (const title of [
      'Por qué Viagem',
      'Cómo funciona',
      'Tu asistente de viaje',
      'Tu próximo viaje empieza acá',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument()
    }
  })

  it('Crear cuenta gratis lleva a /register y Ya tengo cuenta a /login', () => {
    renderLanding({ loggedIn: false })

    for (const link of screen.getAllByRole('link', { name: 'Crear cuenta gratis' })) {
      expect(link).toHaveAttribute('href', '/register')
    }
    expect(screen.getByRole('link', { name: 'Ya tengo cuenta' })).toHaveAttribute('href', '/login')
  })

  it('sin sesión muestra Ingresar', () => {
    renderLanding({ loggedIn: false })

    const [loginLink] = screen.getAllByRole('link', { name: 'Ingresar' })
    expect(loginLink).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('link', { name: 'Ir a mi billetera' })).not.toBeInTheDocument()
  })

  it('con sesión muestra Ir a mi billetera', () => {
    renderLanding({ loggedIn: true })

    expect(screen.getByRole('link', { name: 'Ir a mi billetera' })).toHaveAttribute(
      'href',
      '/dashboard',
    )
  })
})