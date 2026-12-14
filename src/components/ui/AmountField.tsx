import { useId, type ReactNode } from 'react'
import type { Currency } from '../../types/money.ts'
import { currencyOptions } from '../wallet/currencyOptions.ts'
import { Dropdown } from './Dropdown.tsx'

export interface AmountFieldProps {
  label: string
  currencyLabel: string
  amount: string
  currency: Currency
  onAmountChange: (amount: string) => void
  onCurrencyChange: (currency: Currency) => void
  onBlur?: () => void
  error?: ReactNode
  hint?: ReactNode
}

export function AmountField({
  label,
  currencyLabel,
  amount,
  currency,
  onAmountChange,
  onCurrencyChange,
  onBlur,
  error,
  hint,
}: AmountFieldProps) {
  const inputId = useId()
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-main">
        {label}
      </label>
      <div
        className={[
          'flex h-[54px] items-center gap-2 rounded-xl border bg-surface pl-4 pr-1 focus-within:ring-2 focus-within:ring-primary',
          error ? 'border-error' : 'border-line-strong',
        ].join(' ')}
      >
        <input
          id={inputId}
          inputMode="decimal"
          placeholder="0,00"
          autoComplete="off"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-xl font-semibold tabular-nums text-main placeholder:text-faint focus-visible:outline-none"
        />
        <Dropdown
          variant="inline"
          label={currencyLabel}
          options={currencyOptions}
          value={currency}
          onChange={(next) => onCurrencyChange(next as Currency)}
        />
      </div>
      {message && (
        <p id={messageId} className={error ? 'text-sm text-error' : 'text-sm text-muted'}>
          {message}
        </p>
      )}
    </div>
  )
}
