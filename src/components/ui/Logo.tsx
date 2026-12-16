export interface LogoProps {
  size?: number
  withText?: boolean
}

export function Logo({ size = 40, withText = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        role={withText ? undefined : 'img'}
        aria-label={withText ? undefined : 'Viagem'}
        aria-hidden={withText ? true : undefined}
      >
        <circle cx="60" cy="60" r="58" fill="#55286f" />
        <path
          d="M38 44 60 84 82 44"
          stroke="#ffffff"
          strokeWidth="15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M74 17a45 45 0 0 1 29 30" stroke="#c5f26b" strokeWidth="10" strokeLinecap="round" />
      </svg>
      {withText && <span className="font-display text-xl font-extrabold">Viagem</span>}
    </span>
  )
}
