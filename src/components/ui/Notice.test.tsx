import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Notice } from './Notice.tsx'

describe('Notice', () => {
  it('muestra el texto', () => {
    render(<Notice>Cuenta creada. Ya podés ingresar.</Notice>)
    expect(screen.getByText('Cuenta creada. Ya podés ingresar.')).toBeInTheDocument()
  })

  it('el de error tiene role="alert"', () => {
    render(<Notice variant="error">Saldo insuficiente</Notice>)
    expect(screen.getByRole('alert')).toHaveTextContent('Saldo insuficiente')
  })
})