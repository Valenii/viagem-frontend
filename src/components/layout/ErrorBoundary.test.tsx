import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'

function BrokenScreen(): never {
  throw new Error('Falla al dibujar')
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sin errores muestra la pantalla normal', () => {
    render(
      <ErrorBoundary>
        <p>Contenido</p>
      </ErrorBoundary>,
    )

    expect(screen.getByText('Contenido')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('si una pantalla se rompe, muestra el aviso en vez de quedar en blanco', () => {
    render(
      <ErrorBoundary>
        <BrokenScreen />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Algo salió mal' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/')
  })

  it('el botón Volver a cargar recarga la página', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    render(
      <ErrorBoundary>
        <BrokenScreen />
      </ErrorBoundary>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Volver a cargar' }))

    expect(reload).toHaveBeenCalledTimes(1)
    vi.unstubAllGlobals()
  })
})
