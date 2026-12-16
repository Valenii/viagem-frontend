import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { Assistant } from './Assistant.tsx'

const sendMessage = vi.hoisted(() => vi.fn())

const fakeReplies: Record<string, string> = {
  '¿Cómo deposito?': 'Andá a Depositar, elegí la moneda y el monto.',
  '¿Y en euros?': 'Elegí EUR como moneda.',
  '¿Qué es la vista previa?': 'Antes de confirmar ves la tasa de ese momento y cuánto recibís.',
}

vi.mock('../api/services/chat.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/services/chat.ts')>()
  return { ...actual, sendMessage }
})

beforeEach(() => {
  sendMessage.mockReset()
  sendMessage.mockImplementation(async (message: string) =>
    message in fakeReplies
      ? { reply: fakeReplies[message], outOfScope: false }
      : { reply: 'Solo puedo ayudarte con Viagem: depositar, operar, transferir, tasas y tu historial. ¿Querés saber algo de eso?', outOfScope: true },
  )
})

function renderAssistant() {
  render(<Assistant />)
  return userEvent.setup()
}

function conversation() {
  return within(screen.getByRole('log', { name: 'Conversación' }))
}

describe('Assistant', () => {
  it('saluda y ofrece sugerencias', () => {
    renderAssistant()

    expect(screen.getByRole('heading', { level: 1, name: 'Asistente' })).toBeInTheDocument()
    expect(conversation().getByText(/Soy Viagi, tu billetera viajera/)).toBeInTheDocument()
    expect(screen.getByText('Asistente con IA')).toBeInTheDocument()
    expect(screen.getByText('Viagi usa IA y puede equivocarse. Ve tus saldos y movimientos, pero no mueve tu plata.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '¿Cómo compro dólares?' })).toBeInTheDocument()
  })

  it('al mandar una pregunta la muestra, avisa que está escribiendo y muestra la respuesta', async () => {
    const user = renderAssistant()

    await user.type(screen.getByLabelText('Tu pregunta'), '¿Cómo deposito?')
    await user.click(screen.getByRole('button', { name: 'Enviar' }))

    expect(conversation().getByText('¿Cómo deposito?')).toBeInTheDocument()
    expect(await conversation().findByText(/Andá a Depositar/)).toBeInTheDocument()
    expect(screen.queryByText('Escribiendo…')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Tu pregunta')).toHaveValue('')
  })

  it('una sugerencia se manda como pregunta y las sugerencias desaparecen', async () => {
    const user = renderAssistant()

    await user.click(screen.getByRole('button', { name: '¿Qué es la vista previa?' }))

    expect(await conversation().findByText(/ves la tasa de ese momento/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '¿Cómo compro dólares?' })).not.toBeInTheDocument()
  })

  it('a una pregunta ajena a la app contesta que solo ayuda con Viagem', async () => {
    const user = renderAssistant()

    await user.type(screen.getByLabelText('Tu pregunta'), '¿Quién ganó el partido?{Enter}')

    expect(await conversation().findByText(/Solo puedo ayudarte con Viagem/)).toBeInTheDocument()
  })

  it('no deja mandar un mensaje vacío y cuenta los caracteres hasta 500', async () => {
    const user = renderAssistant()

    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
    expect(screen.getByText('0/500')).toBeInTheDocument()
    expect(screen.getByLabelText('Tu pregunta')).toHaveAttribute('maxLength', '500')

    await user.type(screen.getByLabelText('Tu pregunta'), '   ')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled()
    expect(screen.getByText('3/500')).toBeInTheDocument()
  })

  it('manda como historial los mensajes anteriores', async () => {
    const user = renderAssistant()

    await user.type(screen.getByLabelText('Tu pregunta'), '¿Cómo deposito?{Enter}')
    await conversation().findByText(/Andá a Depositar/)
    await user.type(screen.getByLabelText('Tu pregunta'), '¿Y en euros?{Enter}')

    expect(sendMessage).toHaveBeenLastCalledWith('¿Y en euros?', [
      { role: 'user', text: '¿Cómo deposito?' },
      { role: 'assistant', text: expect.stringContaining('Andá a Depositar') },
    ])
  })

  it('si el asistente no responde, avisa el motivo y Reintentar vuelve a preguntar', async () => {
    sendMessage.mockRejectedValueOnce(
      new ApiError('El asistente no está disponible ahora. Probá de nuevo en unos minutos.', 503),
    )
    const user = renderAssistant()

    await user.type(screen.getByLabelText('Tu pregunta'), '¿Cómo deposito?{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('El asistente no está disponible ahora.')

    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await conversation().findByText(/Andá a Depositar/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(conversation().getAllByText('¿Cómo deposito?')).toHaveLength(1)
  })
})
