import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { tokenStorage } from '../api/tokenStorage.ts'
import { AuthProvider } from '../context/AuthProvider.tsx'
import { Landing } from './Landing.tsx'

function renderLanding({ loggedIn }: { loggedIn: boolean }) {
  if (loggedIn) {
    tokenStorage.set('token-de-prueba')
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
      'Conocé a Viagi, tu billetera viajera',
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

  it('sin sesión muestra Ingresar en el header y el footer', () => {
    renderLanding({ loggedIn: false })

    const loginLinks = screen.getAllByRole('link', { name: 'Ingresar' })
    expect(loginLinks).toHaveLength(2)
    for (const link of loginLinks) {
      expect(link).toHaveAttribute('href', '/login')
    }
    expect(screen.queryByRole('link', { name: 'Ir a mi billetera' })).not.toBeInTheDocument()
  })

  it('con sesión todos los links de cuenta llevan a /dashboard', () => {
    renderLanding({ loggedIn: true })

    const walletLinks = screen.getAllByRole('link', { name: 'Ir a mi billetera' })
    expect(walletLinks).toHaveLength(3)
    for (const link of walletLinks) {
      expect(link).toHaveAttribute('href', '/dashboard')
    }
    expect(screen.queryByRole('link', { name: 'Ingresar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ya tengo cuenta' })).not.toBeInTheDocument()
  })
})
