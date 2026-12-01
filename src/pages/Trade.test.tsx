import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Trade } from './Trade.tsx'

describe('Trade', () => {
  it('avisa que la sección se está integrando con el servidor', () => {
    render(<Trade />)

    expect(screen.getByRole('heading', { level: 1, name: 'Operar' })).toBeInTheDocument()
    expect(screen.getByText('Esta sección se está integrando con el servidor.')).toBeInTheDocument()
  })
})
