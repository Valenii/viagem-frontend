import { Link } from 'react-router'
import { getMe } from '../api/services/auth.ts'
import { getWalletSummary } from '../api/services/wallet.ts'
import { Amount } from '../components/ui/Amount.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { MovementList } from '../components/wallet/MovementList.tsx'
import { RateChart } from '../components/wallet/RateChart.tsx'
import { useRequest } from '../hooks/useRequest.ts'
import type { Currency } from '../types/money.ts'

const currencyNames: Record<Currency, string> = {
  ARS: 'Peso argentino',
  USD: 'Dólar estadounidense',
  EUR: 'Euro',
}

const rateFormatter = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

async function loadDashboard() {
  const [user, summary] = await Promise.all([getMe(), getWalletSummary()])
  return { firstName: user.firstName, summary }
}

function HeroAction({ to, label, icon }: { to: string; label: string; icon: string }) {
  return (
    <Link
      to={to}
      className="group flex flex-col items-center gap-2 rounded-2xl py-1 text-sm font-semibold text-on-hero focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-hero"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-hero-sub transition duration-150 group-hover:bg-hero-line group-active:scale-95">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={icon} />
        </svg>
      </span>
      {label}
    </Link>
  )
}

export function Home() {
  const { data, error, retry } = useRequest(loadDashboard)
  const summary = data?.summary

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-sm text-muted">{data ? `Hola, ${data.firstName}` : 'Hola'}</p>
          <h1 className="text-3xl">Dashboard</h1>
        </div>
        <ButtonLink to="/deposit" variant="accent" className="shrink-0 max-sm:px-4">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Depositar
        </ButtonLink>
      </div>

      {error ? (
        <RetryNotice message={`No pudimos cargar tu billetera. ${error}`} onRetry={retry} />
      ) : !summary ? (
        <div className="flex justify-center py-12">
          <Loading label="Cargando tu billetera" size="lg" />
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card variant="hero" as="section" className="flex flex-col gap-4 p-6">
              <h2 className="text-sm font-normal text-hero-muted font-sans">Saldo total</h2>
              <Amount value={summary.totalUsd} currency="USD" size="xl" />
              <div className="grid grid-cols-3 gap-2">
                <HeroAction to="/trade?from=ARS&to=USD" label="Comprar" icon="M17 7L7 17M7 9v8h8" />
                <HeroAction to="/trade?from=USD&to=ARS" label="Vender" icon="M7 17L17 7M9 7h8v8" />
                <HeroAction to="/trade?from=USD&to=EUR" label="Intercambiar" icon="M4 9h14l-4-4M20 15H6l4 4" />
              </div>
            </Card>

            <Card as="section" className="flex flex-col gap-2 px-6 py-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg">Mis monedas</h2>
                <span className="text-sm text-muted">ARS · USD · EUR</span>
              </div>
              <ul className="flex flex-col">
                {summary.balances.map((balance) => (
                  <li
                    key={balance.currency}
                    className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 font-display text-xs font-bold">
                      {balance.currency}
                    </span>
                    <span className="flex-1 text-sm font-semibold">{currencyNames[balance.currency]}</span>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-display font-bold">
                        <Amount value={balance.amount} currency={balance.currency} />
                      </span>
                      {balance.currency !== 'USD' && (
                        <span className="text-xs text-muted">
                          <Amount value={balance.usdValue} currency="USD" size="sm" />
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card as="section" className="flex flex-col gap-3 px-6 py-5">
              <h2 className="text-lg">Últimos movimientos</h2>
              {summary.movements.length === 0 ? (
                <p className="py-3 text-sm text-muted">Todavía no hiciste operaciones.</p>
              ) : (
                <MovementList movements={summary.movements} />
              )}
              <Link to="/history" className="text-sm font-semibold text-primary">
                Ver todo el historial
              </Link>
            </Card>

            <Card as="section" className="flex flex-col gap-3 px-6 py-5">
              <div className="flex flex-col gap-1">
                <h2 className="text-lg">Tasas de hoy</h2>
                <p className="text-sm text-muted">Tasas de referencia entre tus 3 monedas</p>
              </div>
              <ul className="grid grid-cols-3 gap-2">
                {summary.rates.map((rate) => (
                  <li
                    key={`${rate.from}-${rate.to}`}
                    className="flex flex-col gap-0.5 rounded-xl border border-line px-2.5 py-2.5 sm:px-3"
                  >
                    <span className="text-xs font-semibold text-muted">1 {rate.from}</span>
                    <span className="font-display text-sm font-bold tabular-nums sm:text-base">
                      {rateFormatter.format(Number(rate.value))} {rate.to}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <RateChart />
        </>
      )}
    </div>
  )
}