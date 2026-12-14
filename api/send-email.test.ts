import { SESClient, type SendEmailCommand } from '@aws-sdk/client-ses'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './send-email.ts'

const SECRET = 'clave-de-prueba'

const email = {
  to: 'ana@mail.com',
  subject: 'VIAGEM - Compra de divisas confirmada',
  text: 'Tu operación se realizó correctamente.',
}

const send = vi.spyOn(SESClient.prototype, 'send')

function post(body: unknown, authorization: string | null = `Bearer ${SECRET}`) {
  return POST(
    new Request('http://localhost/api/send-email', {
      method: 'POST',
      headers: authorization ? { authorization } : {},
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  )
}

beforeEach(() => {
  send.mockReset()
  send.mockImplementation(async () => ({ MessageId: 'mensaje-1' }))
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubEnv('EMAIL_FUNCTION_SECRET', SECRET)
  vi.stubEnv('SES_REGION', 'eu-north-1')
  vi.stubEnv('SES_ACCESS_KEY_ID', 'id-de-prueba')
  vi.stubEnv('SES_SECRET_ACCESS_KEY', 'secreto-de-prueba')
  vi.stubEnv('SES_FROM_EMAIL', 'viagem@mail.com')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('POST /api/send-email', () => {
  it('manda el email con el remitente configurado y devuelve el id', async () => {
    const response = await post(email)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ messageId: 'mensaje-1' })
    expect(send).toHaveBeenCalledTimes(1)
    const command = send.mock.calls[0][0] as SendEmailCommand
    expect(command.input).toEqual({
      Source: 'viagem@mail.com',
      Destination: { ToAddresses: ['ana@mail.com'] },
      Message: {
        Subject: { Data: email.subject, Charset: 'UTF-8' },
        Body: { Text: { Data: email.text, Charset: 'UTF-8' } },
      },
    })
  })

  it.each([
    ['sin clave', null],
    ['con una clave incorrecta', 'Bearer otra-clave'],
    ['con la clave sin Bearer', SECRET],
  ])('%s responde 401 y no manda nada', async (_case, authorization) => {
    const response = await post(email, authorization)

    expect(response.status).toBe(401)
    expect(send).not.toHaveBeenCalled()
  })

  it.each([
    ['el body no es JSON', 'hola'],
    ['el body es null', null],
    ['falta el destinatario', { ...email, to: undefined }],
    ['el destinatario no es un email', { ...email, to: 'ana' }],
    ['hay más de un destinatario', { ...email, to: 'ana@mail.com,juan@mail.com' }],
    ['el asunto está vacío', { ...email, subject: ' ' }],
    ['el asunto tiene un salto de línea', { ...email, subject: 'Hola\r\nBcc: otro@mail.com' }],
    ['el texto está vacío', { ...email, text: '' }],
    ['el texto es demasiado largo', { ...email, text: 'a'.repeat(5001) }],
  ])('si %s responde 400 y no manda nada', async (_case, body) => {
    const response = await post(body)

    expect(response.status).toBe(400)
    expect(send).not.toHaveBeenCalled()
  })

  it.each(['EMAIL_FUNCTION_SECRET', 'SES_REGION', 'SES_ACCESS_KEY_ID', 'SES_SECRET_ACCESS_KEY', 'SES_FROM_EMAIL'])(
    'si falta %s responde 500 y no manda nada',
    async (variable) => {
      vi.stubEnv(variable, '')

      const response = await post(email)

      expect(response.status).toBe(500)
      expect(send).not.toHaveBeenCalled()
    },
  )

  it('si SES rechaza el envío responde 502 sin mostrar el detalle', async () => {
    send.mockImplementation(async () => {
      throw new Error('Email address is not verified: ana@mail.com')
    })

    const response = await post(email)

    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: 'No se pudo enviar el email' })
  })
})
