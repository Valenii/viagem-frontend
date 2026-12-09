import type { Currency } from '../../types/money.ts'
import { formatMoney } from './formatMoney.ts'

export interface AmountProps {
  value: string
  currency: Currency
  size?: 'sm' | 'md' | 'lg' | 'xl'
  approx?: boolean
}

const sizes = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'font-display font-extrabold text-2xl',
  xl: 'font-display font-extrabold text-4xl',
}

export function Amount({ value, currency, size = 'md', approx = false }: AmountProps) {
  return (
    <span className={`tabular-nums ${sizes[size]}`}>
      {`${approx ? '≈ ' : ''}${formatMoney(value, currency)}`}
    </span>
  )
}