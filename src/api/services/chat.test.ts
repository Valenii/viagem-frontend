import { describe, expect, it } from 'vitest'
import { OUT_OF_SCOPE_REPLY, sendMessage } from './chat.ts'

describe('chat service (respuestas de ejemplo)', () => {
  it('responde preguntas de la app, sin importar mayúsculas ni tildes', async () => {
    const answer = await sendMessage('¿Cómo COMPRO dólares?', [])

    expect(answer.outOfScope).toBe(false)
    expect(answer.reply).toContain('Operar')
  })

  it('a una pregunta ajena a la app responde el mensaje fijo', async () => {
    const answer = await sendMessage('¿Quién ganó el partido de fútbol?', [])

    expect(answer).toEqual({ reply: OUT_OF_SCOPE_REPLY, outOfScope: true })
  })
})
