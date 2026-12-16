import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { AppLayout } from './AppLayout.tsx'

function renderAppLayout(path = '/') {
  const onLogout = vi.fn()
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppLayout onLogout={onLogout} />}>
          <Route path="/" element={<p>Página de prueba</p>} />
          <Route path="/trade" element={<p>Operar</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  return onLogout
}

describe('AppLayout', () => {
  it('dibuja la página adentro del marco', () => {
    renderAppLayout()
    expect(screen.getByText('Página de prueba')).toBeInTheDocument()
  })

  it('tiene los 4 links con su href', () => {
    renderAppLayout()
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' })
    expect(within(nav).getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/dashboard')
    expect(within(nav).getByRole('link', { name: 'Operar' })).toHaveAttribute('href', '/trade')
    expect(within(nav).getByRole('link', { name: 'Historial' })).toHaveAttribute('href', '/history')
    expect(within(nav).getByRole('link', { name: 'Asistente' })).toHaveAttribute('href', '/assistant')
  })

  it('al hacer clic en Cerrar sesión llama a onLogout', async () => {
    const onLogout = renderAppLayout()
    const [logoutButton] = screen.getAllByRole('button', { name: 'Cerrar sesión' })
    await userEvent.click(logoutButton)
    expect(onLogout).toHaveBeenCalledTimes(1)
  })

  it('la píldora de la barra se ubica en la sección activa', () => {
    renderAppLayout('/trade')
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' })
    const pill = nav.querySelector('.nav-pill') as HTMLElement
    expect(pill.style.translate).toMatch(/^100%/)
    expect(pill.style.opacity).toBe('1')
  })

  it('sin sección activa la píldora no se ve', () => {
    renderAppLayout()
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' })
    const pill = nav.querySelector('.nav-pill') as HTMLElement
    expect(pill.style.opacity).toBe('0')
  })
})
