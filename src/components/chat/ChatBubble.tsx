import type { ChatMessage } from '../../types/chat.ts'

export function ChatBubble({ message }: { message: ChatMessage }) {
  const fromUser = message.role === 'user'

  return (
    <li className={fromUser ? 'flex justify-end' : 'flex justify-start'}>
      <p
        className={[
          'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm',
          fromUser ? 'rounded-br-md bg-primary text-on-primary' : 'rounded-bl-md border border-line bg-surface',
        ].join(' ')}
      >
        <span className="sr-only">{fromUser ? 'Vos: ' : 'Asistente: '}</span>
        {message.text}
      </p>
    </li>
  )
}
