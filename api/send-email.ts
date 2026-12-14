import { createHash, timingSafeEqual } from 'node:crypto'
import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses'

const EMAIL_PATTERN = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/
const MAX_SUBJECT_LENGTH = 200
const MAX_TEXT_LENGTH = 5000
const TIMEOUT_MS = 8000

type EmailRequest = {
  to: string
  subject: string
  text: string
}

function readConfig() {
  const secret = process.env.EMAIL_FUNCTION_SECRET
  const region = process.env.SES_REGION
  const accessKeyId = process.env.SES_ACCESS_KEY_ID
  const secretAccessKey = process.env.SES_SECRET_ACCESS_KEY
  const from = process.env.SES_FROM_EMAIL

  if (!secret || !region || !accessKeyId || !secretAccessKey || !from) return null
  return { secret, region, accessKeyId, secretAccessKey, from }
}

function hash(value: string) {
  return createHash('sha256').update(value).digest()
}

function isAuthorized(request: Request, secret: string) {
  const header = request.headers.get('authorization') ?? ''
  return timingSafeEqual(hash(header), hash(`Bearer ${secret}`))
}

function parseEmail(body: unknown): EmailRequest | null {
  if (typeof body !== 'object' || body === null) return null
  const { to, subject, text } = body as Record<string, unknown>

  if (typeof to !== 'string' || !EMAIL_PATTERN.test(to)) return null
  if (typeof subject !== 'string' || !subject.trim() || subject.length > MAX_SUBJECT_LENGTH) return null
  if (/[\r\n]/.test(subject)) return null
  if (typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT_LENGTH) return null

  return { to, subject, text }
}

export async function POST(request: Request) {
  const config = readConfig()
  if (!config) {
    console.error('[send-email] Faltan variables de entorno')
    return Response.json({ error: 'El envío de emails no está configurado' }, { status: 500 })
  }

  if (!isAuthorized(request, config.secret)) {
    return Response.json({ error: 'No autorizado' }, { status: 401 })
  }

  const email = parseEmail(await request.json().catch(() => null))
  if (!email) {
    return Response.json({ error: 'Datos del email inválidos' }, { status: 400 })
  }

  const client = new SESClient({
    region: config.region,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    maxAttempts: 2,
  })

  try {
    const result = await client.send(
      new SendEmailCommand({
        Source: config.from,
        Destination: { ToAddresses: [email.to] },
        Message: {
          Subject: { Data: email.subject, Charset: 'UTF-8' },
          Body: { Text: { Data: email.text, Charset: 'UTF-8' } },
        },
      }),
      { abortSignal: AbortSignal.timeout(TIMEOUT_MS) },
    )
    return Response.json({ messageId: result.MessageId })
  } catch (error) {
    console.error('[send-email] SES rechazó el envío:', error instanceof Error ? error.name : 'Error desconocido')
    return Response.json({ error: 'No se pudo enviar el email' }, { status: 502 })
  }
}
