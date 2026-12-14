import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

export interface DropdownOption {
  value: string
  label: string
  description?: string
  badge?: string
}

export interface DropdownProps {
  label: string
  options: DropdownOption[]
  value: string
  onChange: (value: string) => void
  variant?: 'field' | 'inline'
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-muted"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  )
}

export function Dropdown({ label, options, value, onChange, variant = 'field' }: DropdownProps) {
  const baseId = useId()
  const labelId = `${baseId}-label`
  const listId = `${baseId}-list`
  const optionId = (index: number) => `${baseId}-option-${index}`
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const selected = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  function openList() {
    setActiveIndex(selectedIndex)
    setOpen(true)
  }

  function choose(index: number) {
    onChange(options[index].value)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openList()
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, options.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(activeIndex)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const triggerClasses =
    variant === 'inline'
      ? 'flex h-10 items-center gap-1.5 border-l border-line pl-3 pr-2 font-bold text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-r-lg'
      : 'flex h-[50px] w-full items-center justify-between gap-2 rounded-xl border border-line-strong bg-surface px-4 text-left text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

  const listClasses =
    variant === 'inline'
      ? 'right-0 w-60'
      : 'left-0 w-full'

  return (
    <div ref={wrapperRef} className={variant === 'inline' ? 'relative shrink-0' : 'relative flex flex-col gap-1.5'}>
      {variant === 'field' ? (
        <span id={labelId} className="text-sm font-medium text-main">
          {label}
        </span>
      ) : (
        <span id={labelId} className="sr-only">
          {label}
        </span>
      )}
      <button
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={triggerClasses}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronIcon />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          className={`absolute top-[calc(100%+6px)] z-20 flex flex-col gap-0.5 rounded-2xl border border-line bg-surface p-1.5 shadow-lg ${listClasses}`}
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex
            const isActive = index === activeIndex
            return (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={[
                  'flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-main',
                  isActive || isSelected ? 'bg-surface-2' : '',
                ].join(' ')}
              >
                {option.badge && (
                  <span className="flex h-7 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-xs font-bold">
                    {option.badge}
                  </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-semibold">{option.label}</span>
                  {option.description && <span className="text-xs text-muted">{option.description}</span>}
                </span>
                {isSelected && <CheckIcon />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
