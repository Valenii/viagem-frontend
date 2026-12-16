import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { AiBadge } from '../components/chat/AiBadge.tsx'
import { ViagiAvatar } from '../components/chat/ViagiAvatar.tsx'
import { ViagiName } from '../components/chat/ViagiName.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Logo } from '../components/ui/Logo.tsx'
import { ThemeToggle } from '../components/ui/ThemeToggle.tsx'
import { useAuth } from '../hooks/useAuth.ts'

const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

const benefits: { title: string; text: string; icon: ReactNode }[] = [
  {
    title: '0% de comisión',
    text: 'Cambiar entre monedas no te cuesta nada.',
    icon: (
      <svg {...iconProps}>
        <path d="M19 5 5 19" />
        <circle cx="7" cy="7" r="2.5" />
        <circle cx="17" cy="17" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Tipo de cambio real',
    text: 'La cotización del mercado, sin márgenes escondidos.',
    icon: (
      <svg {...iconProps}>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
  {
    title: 'Sin sorpresas',
    text: 'Ves exactamente cuánto recibís antes de confirmar.',
    icon: (
      <svg {...iconProps}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
  {
    title: 'Todo en un lugar',
    text: 'ARS, USD y EUR en una app pensada para viajar.',
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="6" width="18" height="13" rx="3" />
        <path d="M3 10h18" />
        <path d="M16 14h2" />
      </svg>
    ),
  },
]

const steps = [
  { title: 'Creá tu cuenta en un minuto', text: 'Con tu nombre, tu email y una contraseña.' },
  { title: 'Cargá saldo', text: 'Sumá saldo a tu billetera para tenerlo listo.' },
  { title: 'Cambiá cuando quieras', text: 'Pasá de una moneda a otra en segundos.' },
]

export function Landing() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-page text-main">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <Logo withText />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <ButtonLink to="/dashboard" variant="secondary">
              Ir a mi billetera
            </ButtonLink>
          ) : (
            <ButtonLink to="/login" variant="secondary">
              Ingresar
            </ButtonLink>
          )}
        </div>
      </header>

      <main className="flex flex-col gap-16 pb-16 lg:gap-24 lg:pb-24">
        <div className="px-4 lg:px-8">
          <Card
            variant="hero"
            as="section"
            className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:px-10 lg:px-16 lg:py-24"
          >
            <h1 className="max-w-3xl text-4xl leading-tight lg:text-6xl">
              Viajá con tu plata, en la moneda que necesites
            </h1>
            <p className="max-w-2xl text-lg text-hero-muted lg:text-xl">
              Pesos, dólares y euros en una sola billetera. Sin comisiones y al tipo de cambio real.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/register" variant="accent" size="lg">
                Crear cuenta gratis
              </ButtonLink>
              {isAuthenticated ? (
                <ButtonLink to="/dashboard" variant="on-hero" size="lg">
                  Ir a mi billetera
                </ButtonLink>
              ) : (
                <ButtonLink to="/login" variant="on-hero" size="lg">
                  Ya tengo cuenta
                </ButtonLink>
              )}
            </div>
          </Card>
        </div>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 lg:px-8">
          <h2 className="text-2xl lg:text-3xl">Por qué Viagem</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <li key={benefit.title}>
                <Card className="flex h-full flex-col gap-3 p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-on-primary-soft">
                    {benefit.icon}
                  </span>
                  <h3 className="text-lg">{benefit.title}</h3>
                  <p className="text-muted">{benefit.text}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 lg:px-8">
          <h2 className="text-2xl lg:text-3xl">Cómo funciona</h2>
          <ol className="grid gap-6 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-extrabold text-on-primary"
                >
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg">{step.title}</h3>
                  <p className="text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 lg:grid-cols-2 lg:items-center lg:px-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <ViagiAvatar size={56} />
              <AiBadge />
            </div>
            <h2 className="text-2xl lg:text-3xl">
              Conocé a <ViagiName />, tu billetera viajera
            </h2>
            <p className="text-muted">
              Viagi te explica cómo usar Viagem, te dice cuánto tenés en cada moneda y te cuenta tus últimos movimientos.
              Usa IA, así que puede equivocarse, y nunca mueve tu plata.
            </p>
            <p className="text-muted">Y después de cada operación, te llega el comprobante por email.</p>
          </div>
          <Card className="flex flex-col gap-3 p-6">
            <p className="sr-only">Ejemplo de conversación con Viagi</p>
            <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-on-primary">
              ¿Cómo compro dólares?
            </p>
            <div className="flex max-w-[90%] items-end gap-2 self-start">
              <ViagiAvatar size={28} />
              <p className="rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-3 text-main">
                Andá a Operar, elegí pagar con pesos y recibir dólares, y poné el monto. Antes de confirmar ves la tasa y
                cuánto recibís.
              </p>
            </div>
          </Card>
        </section>

        <div className="px-4 lg:px-8">
          <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-3xl bg-primary-soft px-6 py-12 text-center text-on-primary-soft lg:py-16">
            <h2 className="text-2xl lg:text-3xl">Tu próximo viaje empieza acá</h2>
            <ButtonLink to="/register" variant="accent" size="lg">
              Crear cuenta gratis
            </ButtonLink>
          </section>
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between lg:px-8">
          <Logo withText size={32} />
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="text-sm font-semibold text-primary"
          >
            {isAuthenticated ? 'Ir a mi billetera' : 'Ingresar'}
          </Link>
          <p className="text-sm text-muted">© 2026 Viagem</p>
        </div>
      </footer>
    </div>
  )
}
