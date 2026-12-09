import type { ChatMessage, ChatReply } from '../../types/chat.ts'

export const MAX_MESSAGE_LENGTH = 500
export const MAX_HISTORY = 6

export const OUT_OF_SCOPE_REPLY =
  'Solo puedo ayudarte con Viagem: depositar, operar, transferir, tasas y tu historial. ¿Querés saber algo de eso?'

const sampleReplies: { keywords: string[]; reply: string }[] = [
  {
    keywords: ['deposit', 'cargar', 'recarg'],
    reply: 'Andá a Depositar, elegí la moneda y el monto. La plata (simulada) se suma a tu saldo al instante.',
  },
  {
    keywords: ['transfer', 'mandar', 'enviar'],
    reply: 'Andá a Transferir, poné el email de la otra persona, la moneda y el monto. Antes de enviar te mostramos el resumen.',
  },
  {
    keywords: ['vista previa', 'tasa', 'cotiz'],
    reply: 'Antes de confirmar una operación ves la tasa de ese momento, cuánto recibís y que la comisión es 0. Si la tasa cambia al confirmar, te mostramos la nueva para que decidas.',
  },
  {
    keywords: ['compr', 'dolar', 'euro'],
    reply: 'Andá a Operar, elegí pagar con ARS y recibir USD o EUR, y poné el monto. Antes de confirmar ves la tasa y cuánto recibís.',
  },
  {
    keywords: ['vend', 'pesos'],
    reply: 'Andá a Operar, elegí pagar con USD o EUR y recibir ARS, y poné el monto. Antes de confirmar ves cuántos pesos recibís.',
  },
  {
    keywords: ['intercambi', 'cambiar'],
    reply: 'En Operar podés pasar de dólares a euros o al revés. Elegí las dos monedas y el monto, y confirmás después de ver la vista previa.',
  },
  {
    keywords: ['saldo', 'cuanto tengo', 'plata'],
    reply: 'Tu saldo lo ves en el Dashboard: el total en dólares y cuánto tenés en cada moneda. Yo no tengo acceso a tu cuenta.',
  },
  {
    keywords: ['historial', 'movimiento', 'operaciones'],
    reply: 'En Historial están todas tus operaciones, de la más nueva a la más vieja. Podés filtrarlas por tipo y por moneda.',
  },
  {
    keywords: ['comision', 'costo', 'cobra'],
    reply: 'Viagem no cobra comisión: usás el tipo de cambio real, sin margen escondido.',
  },
  {
    keywords: ['viaj', 'viagem', 'hola', 'ayuda'],
    reply: 'Te ayudo a usar Viagem: depositar, comprar, vender e intercambiar monedas, transferir y entender las tasas. ¿Qué querés hacer?',
  },
]

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export async function sendMessage(message: string, history: ChatMessage[]): Promise<ChatReply> {
  void history
  const text = normalize(message)
  const match = sampleReplies.find(({ keywords }) => keywords.some((keyword) => text.includes(keyword)))
  if (!match) return { reply: OUT_OF_SCOPE_REPLY, outOfScope: true }
  return { reply: match.reply, outOfScope: false }
}
