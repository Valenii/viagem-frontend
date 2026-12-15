import type { ChatMessage } from '../../types/chat.ts'
import { ViagiAvatar } from './ViagiAvatar.tsx'

export function ChatBubble({ message }: { message: ChatMessage }) {
  const fromUser = message.role === 'user'

  return (
    <li className={fromUser ? 'flex justify-end' : 'flex items-end justify-start gap-2'}>
      {!fromUser && <ViagiAvatar size={28} />}
      <p
        className={[
          'max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm',
          fromUser ? 'rounded-br-md bg-primary text-on-primary' : 'rounded-bl-md border border-line bg-surface',
        ].join(' ')}
      >
        <span className="sr-only">{fromUser ? 'Vos: ' : 'Viagi: '}</span>
        {message.text}
      </p>
    </li>
  )
}
