import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Assistant } from './Assistant.tsx'

describe('Assistant', () => {
  it('avisa que la sección se está integrando con el servidor', () => {
    render(<Assistant />)

    expect(screen.getByRole('heading', { level: 1, name: 'Asistente' })).toBeInTheDocument()
    expect(screen.getByText('Esta sección se está integrando con el servidor.')).toBeInTheDocument()
  })
})
