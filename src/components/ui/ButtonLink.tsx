import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { ButtonProps } from './Button.tsx'
import { buttonClasses } from './buttonClasses.ts'

export interface ButtonLinkProps {
  to: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  fullWidth?: boolean
  className?: string
  children: ReactNode
}

export function ButtonLink({ to, variant, size, fullWidth, className, children }: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonClasses({ variant, size, fullWidth, className })}>
      {children}
    </Link>
  )
}