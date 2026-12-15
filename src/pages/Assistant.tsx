import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { toApiError } from '../api/errors.ts'
import { MAX_HISTORY, MAX_MESSAGE_LENGTH, sendMessage } from '../api/services/chat.ts'
import { ChatBubble } from '../components/chat/ChatBubble.tsx'
import { ViagiAvatar } from '../components/chat/ViagiAvatar.tsx'
import { ViagiName } from '../components/chat/ViagiName.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Card } from '../components/ui/Card.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import type { ChatMessage } from '../types/chat.ts'

const welcome: ChatMessage = {
  role: 'assistant',
  text: '¡Hola! Soy Viagi, tu billetera viajera. Te doy una mano para depositar, operar, transferir y entender las tasas. ¿Qué querés saber?',
}

const suggestions = ['¿Cómo compro dólares?', '¿Qué es la vista previa?', '¿Cómo deposito?']

export function Assistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const [failedMessage, setFailedMessage] = useState<string>()

  async function ask(text: string, previous: ChatMessage[]) {
    setPending(true)
    setError(undefined)
    setFailedMessage(undefined)
    try {
      const answer = await sendMessage(text, previous.slice(-MAX_HISTORY))
      setMessages((current) => [...current, { role: 'assistant', text: answer.reply }])
    } catch (requestError) {
      setError(toApiError(requestError).message)
      setFailedMessage(text)
    } finally {
      setPending(false)
    }
  }

  function send(text: string) {
    const trimmed = text.trim()
    if (!trimmed || pending) return
    const previous = messages
    setMessages([...previous, { role: 'user', text: trimmed }])
    setDraft('')
    void ask(trimmed, previous)
  }

  function retry() {
    if (!failedMessage) return
    void ask(failedMessage, messages.slice(0, -1))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send(draft)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send(draft)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Asistente</h1>
        <p className="text-sm text-muted">Preguntá cómo usar Viagem. No tengo acceso a los datos de tu cuenta.</p>
      </div>

      <Card as="section" className="flex max-w-2xl flex-col gap-4 p-4 sm:p-6">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <ViagiAvatar size={48} />
          <div className="flex flex-col">
            <span className="flex flex-wrap items-center gap-2">
              <ViagiName className="text-xl" />
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-on-primary-soft">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2c.8 4.6 3.4 7.2 8 8-4.6.8-7.2 3.4-8 8-.8-4.6-3.4-7.2-8-8 4.6-.8 7.2-3.4 8-8z" />
                </svg>
                Asistente con IA
              </span>
            </span>
            <span className="text-xs text-muted">Tu billetera viajera</span>
          </div>
        </div>
        <ul role="log" aria-live="polite" aria-label="Conversación" className="flex flex-col gap-3">
          <ChatBubble message={welcome} />
          {messages.map((message, index) => (
            <ChatBubble key={index} message={message} />
          ))}
          {pending && (
            <li className="flex items-end justify-start gap-2">
              <ViagiAvatar size={28} />
              <p role="status" className="rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-2.5 text-sm text-muted">
                Escribiendo…
              </p>
            </li>
          )}
        </ul>

        {error && <RetryNotice message={error} onRetry={retry} />}

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <Button key={suggestion} variant="secondary" onClick={() => send(suggestion)}>
                {suggestion}
              </Button>
            ))}
          </div>
        )}

        <p className="flex items-start gap-2 text-xs text-muted">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="mt-px shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5" />
            <path d="M12 8h.01" />
          </svg>
          Viagi usa IA y puede equivocarse. No ve ni mueve tu plata.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <label htmlFor="assistant-message" className="text-sm font-medium">
            Tu pregunta
          </label>
          <textarea
            id="assistant-message"
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribí tu pregunta"
            aria-describedby="assistant-counter"
            className="resize-none rounded-xl border border-line-strong bg-surface px-4 py-3 text-main placeholder:text-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <div className="flex items-center justify-between gap-3">
            <span id="assistant-counter" className="text-xs text-muted tabular-nums">
              {draft.length}/{MAX_MESSAGE_LENGTH}
            </span>
            <Button type="submit" disabled={!draft.trim() || pending}>
              Enviar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
