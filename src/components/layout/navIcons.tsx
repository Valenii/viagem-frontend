import type { ReactNode } from 'react'

export interface NavIconProps {
  active?: boolean
  size?: number
}

function NavIcon({ active = false, size = 24, children }: NavIconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2.1 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function HomeIcon(props: NavIconProps) {
  return (
    <NavIcon {...props}>
      <path d="M3.5 10.5 12 3.8l8.5 6.7" />
      <path d="M5.5 9.2V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.2" />
      <path d="M10 20.5v-4.5a2 2 0 0 1 4 0v4.5" />
    </NavIcon>
  )
}

export function TradeIcon(props: NavIconProps) {
  return (
    <NavIcon {...props}>
      <path d="M4 8h13.5" />
      <path d="M14 4.5 17.5 8 14 11.5" />
      <path d="M20 16H6.5" />
      <path d="M10 12.5 6.5 16l3.5 3.5" />
    </NavIcon>
  )
}

export function TransferIcon(props: NavIconProps) {
  return (
    <NavIcon {...props}>
      <path d="M20.5 3.5 3.9 10.1c-.8.3-.8 1.4 0 1.7l6.1 2.2 2.2 6.1c.3.8 1.4.8 1.7 0z" />
      <path d="M10 14l4.6-4.6" />
    </NavIcon>
  )
}

export function HistoryIcon(props: NavIconProps) {
  return (
    <NavIcon {...props}>
      <path d="M3.6 12a8.4 8.4 0 1 0 2.5-6" />
      <path d="M3.6 4.2v3.9h3.9" />
      <path d="M12 7.6V12l3 1.8" />
    </NavIcon>
  )
}

export function AssistantIcon(props: NavIconProps) {
  return (
    <NavIcon {...props}>
      <path d="M14.5 5.9c-.8-.3-1.6-.4-2.5-.4-4.4 0-8 3.1-8 7 0 1.5.5 2.8 1.3 3.9L4 20l4.6-1.2c1 .5 2.2.7 3.4.7 4.4 0 8-3.1 8-7 0-.5 0-1-.2-1.5" />
      <path d="M12 9.6c.3 1.5 1.1 2.3 2.6 2.6-1.5.3-2.3 1.1-2.6 2.6-.3-1.5-1.1-2.3-2.6-2.6 1.5-.3 2.3-1.1 2.6-2.6z" />
      <path d="M18.8 2.4c.25 1.2.9 1.85 2.1 2.1-1.2.25-1.85.9-2.1 2.1-.25-1.2-.9-1.85-2.1-2.1 1.2-.25 1.85-.9 2.1-2.1z" />
    </NavIcon>
  )
}
