export function ViagiAvatar({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="64" cy="64" r="64" fill="#55286F" />
      <g transform="rotate(-12 64 42)">
        <rect x="25" y="17" width="78" height="48" rx="10" fill="#C5F26B" />
        <circle cx="25" cy="41" r="5" fill="#55286F" />
        <circle cx="103" cy="41" r="5" fill="#55286F" />
        <path
          d="M50 37h10l-7-13h6l14 13h9a4 4 0 0 1 0 8h-9L59 58h-6l7-13H50l-4 5h-4l2-9-2-9h4Z"
          fill="#3E1C52"
        />
      </g>
      <rect x="18" y="62" width="88" height="48" rx="15" fill="#F4EFF7" />
      <path d="M27 74h68" stroke="#55286F" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="42" cy="89" r="6" fill="#1C1222" />
      <circle cx="68" cy="89" r="6" fill="#1C1222" />
      <circle cx="44" cy="87" r="1.8" fill="#F4EFF7" />
      <circle cx="70" cy="87" r="1.8" fill="#F4EFF7" />
      <path d="M48 98c4.667 5 9.333 5 14 0" stroke="#1C1222" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M94 80h14a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H94a9 9 0 0 1 0-18Z"
        fill="#F4EFF7"
        stroke="#55286F"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="95" cy="89" r="3.5" fill="#C5F26B" stroke="#55286F" strokeWidth="2" />
    </svg>
  )
}
