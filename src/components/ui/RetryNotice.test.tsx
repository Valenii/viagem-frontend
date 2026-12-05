import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RetryNotice } from './RetryNotice.tsx'

describe('RetryNotice', () => {
  it('muestra el mensaje como alerta y el botón Reintentar llama a onRetry', async () => {
    const onRetry = vi.fn()
    render(<RetryNotice message="No pudimos cargar tu billetera." onRetry={onRetry} />)

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar tu billetera.')
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
