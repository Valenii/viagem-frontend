import { useEffect, useRef, useState, type ComponentType } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { Logo } from '../ui/Logo.tsx'
import { ThemeToggle } from '../ui/ThemeToggle.tsx'
import {
  AssistantIcon,
  HistoryIcon,
  HomeIcon,
  type NavIconProps,
  TradeIcon,
  TransferIcon,
} from './navIcons.tsx'

export interface AppLayoutProps {
  onLogout: () => void
}

const navItems: { to: string; label: string; Icon: ComponentType<NavIconProps>; ai?: boolean }[] = [
  { to: '/dashboard', label: 'Inicio', Icon: HomeIcon },
  { to: '/trade', label: 'Operar', Icon: TradeIcon },
  { to: '/transfer', label: 'Transferir', Icon: TransferIcon },
  { to: '/history', label: 'Historial', Icon: HistoryIcon },
  { to: '/assistant', label: 'Asistente', Icon: AssistantIcon, ai: true },
]

function LogoutIcon() {
  return (
    <svg
      width={20}
      height={20}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

function useActiveIndex() {
  const { pathname } = useLocation()
  return navItems.findIndex(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
}

function NavPill({ index, vertical = false }: { index: number; vertical?: boolean }) {
  const [moves, setMoves] = useState(0)
  const lastIndex = useRef(index)

  useEffect(() => {
    if (lastIndex.current === index) return
    lastIndex.current = index
    setMoves((count) => count + 1)
  }, [index])

  const position = Math.max(index, 0)
  const name = vertical ? 'nav-stretch-y' : 'nav-stretch'

  return (
    <span
      aria-hidden="true"
      className={`nav-pill pointer-events-none absolute rounded-full bg-glass-pill ${
        vertical ? 'inset-x-0 top-0 h-11' : 'inset-y-0 left-0 w-1/5'
      }`}
      style={{
        translate: vertical ? `0 ${position * 48}px` : `${position * 100}% 0`,
        opacity: index < 0 ? 0 : 1,
        animation: moves === 0 ? undefined : `${name}-${moves % 2 ? 'a' : 'b'} 380ms ease-out`,
      }}
    />
  )
}

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'
const glass = 'border border-glass-line bg-glass shadow-glass backdrop-blur-xl backdrop-saturate-150'

export function AppLayout({ onLogout }: AppLayoutProps) {
  const activeIndex = useActiveIndex()

  return (
    <div className="min-h-screen bg-page text-main lg:flex">
      <aside
        className={`hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col gap-8 rounded-[28px] p-5 text-main lg:sticky lg:top-4 lg:m-4 lg:flex ${glass}`}
      >
        <span className="px-3">
          <Logo withText />
        </span>
        <nav aria-label="Menú lateral" className="relative flex flex-1 flex-col gap-1">
          <NavPill index={activeIndex} vertical />
          {navItems.map(({ to, label, Icon, ai }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative flex h-11 items-center gap-3 rounded-full px-4 text-sm ${focusRing} ${
                  isActive ? 'font-bold text-glass-active' : 'font-semibold text-muted hover:bg-glass-pill'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={ai ? 'text-highlight' : undefined}>
                    <Icon active={isActive} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-2">
          <ThemeToggle variant="full" />
          <button
            type="button"
            onClick={onLogout}
            className={`flex h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold text-muted hover:bg-glass-pill ${focusRing}`}
          >
            <LogoutIcon />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-end gap-2 px-4 py-4 lg:hidden">
          <ThemeToggle variant="icon" />
          <button
            type="button"
            onClick={onLogout}
            aria-label="Cerrar sesión"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-main ${focusRing}`}
          >
            <LogoutIcon />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-32 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Navegación principal"
        className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] rounded-full p-1.5 lg:hidden ${glass}`}
      >
        <div className="relative">
          <NavPill index={activeIndex} />
          <ul className="relative flex">
            {navItems.map(({ to, label, Icon, ai }) => (
              <li key={to} className="flex-1">
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] ${focusRing} ${
                      isActive ? 'font-bold text-glass-active' : 'font-medium text-muted'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={ai ? 'text-highlight' : undefined}>
                        <Icon active={isActive} size={22} />
                      </span>
                      {label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  )
}