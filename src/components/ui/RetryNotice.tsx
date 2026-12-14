import { Button } from './Button.tsx'

export interface RetryNoticeProps {
  message: string
  onRetry: () => void
}

export function RetryNotice({ message, onRetry }: RetryNoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl bg-error-soft px-4 py-3 text-sm text-on-error-soft sm:flex-row sm:items-center sm:justify-between"
    >
      <p>{message}</p>
      <Button variant="secondary" onClick={onRetry} className="shrink-0">
        Reintentar
      </Button>
    </div>
  )
}
