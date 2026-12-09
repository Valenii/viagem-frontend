import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { toApiError } from '../api/errors.ts'
import { MAX_HISTORY, MAX_MESSAGE_LENGTH, sendMessage } from '../api/services/chat.ts'
import { ChatBubble } from '../components/chat/ChatBubble.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Card } from '../components/ui/Card.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import type { ChatMessage } from '../types/chat.ts'

const welcome: ChatMessage = {
  role: 'assistant',
  text: '¡Hola! Soy el asistente de Viagem. Te ayudo a depositar, operar, transferir y entender las tasas. ¿Qué querés saber?',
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
        <ul role="log" aria-live="polite" aria-label="Conversación" className="flex flex-col gap-3">
          <ChatBubble message={welcome} />
          {messages.map((message, index) => (
            <ChatBubble key={index} message={message} />
          ))}
          {pending && (
            <li className="flex justify-start">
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
