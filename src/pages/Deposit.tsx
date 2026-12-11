import { useState, type FormEvent } from 'react'
import { toApiError } from '../api/errors.ts'
import { sendDeposit } from '../api/services/deposit.ts'
import { getWalletSummary } from '../api/services/wallet.ts'
import { parseAmount, validateAmount } from '../components/trade/validateAmount.ts'
import { AmountField } from '../components/ui/AmountField.tsx'
import { Button } from '../components/ui/Button.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { Notice } from '../components/ui/Notice.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { formatMoney } from '../components/ui/formatMoney.ts'
import { useRequest } from '../hooks/useRequest.ts'
import type { DepositResult } from '../types/deposit.ts'
import type { Currency } from '../types/money.ts'

type Step = 'form' | 'confirm' | 'done'

async function loadBalances() {
  const summary = await getWalletSummary()
  return summary.balances
}

export function Deposit() {
  const { data: balances, error: balancesError, retry } = useRequest(loadBalances)
  const [step, setStep] = useState<Step>('form')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [amount, setAmount] = useState('')
  const [touched, setTouched] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string>()
  const [result, setResult] = useState<DepositResult>()

  const current = balances
    ? Number(balances.find((balance) => balance.currency === currency)?.amount ?? 0)
    : undefined
  const amountError = validateAmount(amount, undefined, currency)
  const amountValue = parseAmount(amount)

  function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (amountError) return
    setSendError(undefined)
    setStep('confirm')
  }

  async function handleConfirm() {
    if (amountValue === null) return
    setSending(true)
    try {
      const deposit = await sendDeposit({ currency, amount: amountValue })
      setResult(deposit)
      setStep('done')
    } catch (error) {
      setSendError(toApiError(error).message)
      setStep('form')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Depositar</h1>
        <p className="text-sm text-muted">Cargá plata en tu billetera</p>
      </div>

      {step === 'done' && result ? (
        <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
          <h2 className="text-2xl">¡Listo!</h2>
          <p className="text-lg font-semibold tabular-nums">
            {`Cargaste ${formatMoney(result.transaction.amount, result.transaction.to)}`}
          </p>
          <p className="text-muted">
            {`Tu saldo en ${result.balance.currency}: ${formatMoney(result.balance.amount, result.balance.currency)}`}
          </p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink to="/trade" variant="accent">
              Ir a operar
            </ButtonLink>
            <ButtonLink to="/history" variant="secondary">
              Ver historial
            </ButtonLink>
          </div>
        </Card>
      ) : step === 'confirm' && amountValue !== null ? (
        <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
          <h2 className="text-2xl">¿Estás de acuerdo?</h2>
          <div className="flex flex-col gap-1">
            <p className="text-lg">
              Vas a cargar <strong>{formatMoney(amountValue, currency)}</strong> en tu billetera.
            </p>
            {current !== undefined && (
              <p className="text-sm text-muted">
                {`Tu saldo en ${currency} va a quedar en ${formatMoney(current + amountValue, currency)}.`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="accent" onClick={handleConfirm} disabled={sending}>
              {sending ? <Loading size="sm" label="Depositando" /> : 'Confirmar y depositar'}
            </Button>
            <Button variant="secondary" onClick={() => setStep('form')} disabled={sending}>
              Volver
            </Button>
          </div>
        </Card>
      ) : (
        <Card as="section" className="max-w-xl p-6">
          <form onSubmit={handleContinue} noValidate className="flex flex-col gap-4">
            {balancesError && (
              <RetryNotice message={`No pudimos cargar tus saldos. ${balancesError}`} onRetry={retry} />
            )}

            <AmountField
              label="Monto"
              currencyLabel="Moneda"
              amount={amount}
              currency={currency}
              onAmountChange={setAmount}
              onCurrencyChange={setCurrency}
              onBlur={() => setTouched(true)}
              error={touched ? amountError : undefined}
              hint={current !== undefined ? `Tu saldo en ${currency}: ${formatMoney(current, currency)}` : undefined}
            />

            <Notice>Es plata de prueba: no se cobra nada.</Notice>

            {sendError && <Notice variant="error">{sendError}</Notice>}

            <Button type="submit" variant="accent" size="lg" fullWidth>
              Continuar
            </Button>
          </form>
        </Card>
      )}
    </div>
  )
}
