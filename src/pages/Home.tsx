import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getMe } from '../api/services/auth.ts'
import { getWalletSummary } from '../api/services/wallet.ts'
import { Amount } from '../components/ui/Amount.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import type { Currency } from '../types/money.ts'
import type { MovementType, WalletSummary } from '../types/wallet.ts'

const currencyNames: Record<Currency, string> = {
  ARS: 'Peso argentino',
  USD: 'Dólar estadounidense',
  EUR: 'Euro',
}

const movementLabels: Record<MovementType, string> = {
  COMPRA: 'Compra',
  VENTA: 'Venta',
  INTERCAMBIO: 'Intercambio',
}

const rateFormatter = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

const dayFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function formatMovementDate(value: string, now = new Date()) {
  const date = new Date(value)
  const time = timeFormatter.format(date)
  if (date.toDateString() === now.toDateString()) return `Hoy ${time}`
  return `${dayFormatter.format(date)} ${time}`
}

export function Home() {
  const [firstName, setFirstName] = useState<string>()
  const [summary, setSummary] = useState<WalletSummary>()

  useEffect(() => {
    getMe()
      .then((user) => setFirstName(user.firstName))
      .catch(() => setFirstName(undefined))
    getWalletSummary().then(setSummary)
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted">{firstName ? `Hola, ${firstName}` : 'Hola'}</p>
        <h1 className="text-3xl">Dashboard</h1>
      </div>

      {!summary ? (
        <div className="flex justify-center py-12">
          <Loading label="Cargando tu billetera" size="lg" />
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card variant="hero" as="section" className="flex flex-col gap-4 p-6">
              <h2 className="text-sm font-normal text-hero-muted font-sans">Saldo total</h2>
              <Amount value={summary.totalUsd} currency="USD" size="xl" />
              <div className="flex flex-wrap gap-2">
                <ButtonLink to="/trade" variant="accent" className="max-sm:px-3.5">
                  Comprar
                </ButtonLink>
                <ButtonLink to="/trade" variant="on-hero" className="max-sm:px-3.5">
                  Vender
                </ButtonLink>
                <ButtonLink to="/trade" variant="on-hero" className="max-sm:px-3.5">
                  Intercambiar
                </ButtonLink>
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
              <ul className="flex flex-col">
                {summary.movements.map((movement) => (
                  <li
                    key={movement.id}
                    className="flex flex-col gap-1.5 border-b border-line py-3 last:border-b-0"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold text-on-primary-soft">
                        {movementLabels[movement.type]}
                      </span>
                      <span className="text-sm text-muted">
                        {formatMovementDate(movement.date)}
                      </span>
                    </div>
                    <span className="text-sm font-semibold">
                      <Amount value={movement.from.amount} currency={movement.from.currency} size="sm" />
                      {' → '}
                      <span className="text-primary">
                        <Amount value={movement.to.amount} currency={movement.to.currency} size="sm" />
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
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
        </>
      )}
    </div>
  )
}
