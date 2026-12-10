import { useState, type FormEvent } from 'react'
import { toApiError } from '../api/errors.ts'
import { sendTransfer } from '../api/services/transfer.ts'
import { getWalletSummary } from '../api/services/wallet.ts'
import { EMAIL_PATTERN } from '../components/auth/validation.ts'
import { parseAmount, validateAmount } from '../components/trade/validateAmount.ts'
import { Button } from '../components/ui/Button.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Input } from '../components/ui/Input.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { Notice } from '../components/ui/Notice.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { Select, type SelectOption } from '../components/ui/Select.tsx'
import { formatMoney } from '../components/ui/formatMoney.ts'
import { useRequest } from '../hooks/useRequest.ts'
import type { Currency } from '../types/money.ts'
import type { TransferResult } from '../types/transfer.ts'

type Step = 'form' | 'confirm' | 'done'

const currencyOptions: SelectOption[] = [
  { value: 'ARS', label: 'ARS' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
]

const untouched = { email: false, amount: false }

async function loadBalances() {
  const summary = await getWalletSummary()
  return summary.balances
}

function validateRecipient(email: string) {
  if (!email.trim()) return 'Ingresá el email del destinatario'
  if (!EMAIL_PATTERN.test(email.trim())) return 'Ingresá un email válido'
  return undefined
}

export function Transfer() {
  const { data: balances, error: balancesError, retry } = useRequest(loadBalances)
  const [step, setStep] = useState<Step>('form')
  const [email, setEmail] = useState('')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [amount, setAmount] = useState('')
  const [touched, setTouched] = useState(untouched)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string>()
  const [result, setResult] = useState<TransferResult>()

  const available = balances
    ? Number(balances.find((balance) => balance.currency === currency)?.amount ?? 0)
    : undefined
  const recipient = email.trim()
  const emailError = validateRecipient(email)
  const amountError = validateAmount(amount, available, currency)
  const amountValue = parseAmount(amount)

  function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ email: true, amount: true })
    if (emailError || amountError) return
    setSendError(undefined)
    setStep('confirm')
  }

  async function handleConfirm() {
    if (amountValue === null) return
    setSending(true)
    try {
      const transfer = await sendTransfer({ recipientEmail: recipient, currency, amount: amountValue })
      setResult(transfer)
      setStep('done')
    } catch (error) {
      setSendError(toApiError(error).message)
      setStep('form')
    } finally {
      setSending(false)
    }
  }

  function handleAgain() {
    setEmail('')
    setCurrency('USD')
    setAmount('')
    setTouched(untouched)
    setSendError(undefined)
    setResult(undefined)
    setStep('form')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Transferir</h1>
        <p className="text-sm text-muted">Mandale plata a otro usuario de Viagem</p>
      </div>

      {step === 'done' && result ? (
        <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
          <h2 className="text-2xl">¡Enviado!</h2>
          <p className="text-lg font-semibold tabular-nums">
            {`${formatMoney(result.transaction.amount, result.transaction.from)} a ${result.transaction.recipientEmail}`}
          </p>
          <p className="text-muted">
            {`Tu saldo en ${result.balance.currency}: ${formatMoney(result.balance.amount, result.balance.currency)}`}
          </p>
          <div className="flex flex-wrap gap-2">
            <ButtonLink to="/history" variant="secondary">
              Ver historial
            </ButtonLink>
            <Button onClick={handleAgain}>Hacer otra transferencia</Button>
          </div>
        </Card>
      ) : step === 'confirm' && amountValue !== null ? (
        <Card as="section" className="flex max-w-xl flex-col gap-4 p-6">
          <h2 className="text-2xl">¿Estás de acuerdo?</h2>
          <div className="flex flex-col gap-1">
            <p className="text-lg">{`Vas a enviar ${formatMoney(amountValue, currency)} a ${recipient}.`}</p>
            <p className="text-sm text-muted">No se puede deshacer.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="accent" onClick={handleConfirm} disabled={sending}>
              {sending ? <Loading size="sm" label="Enviando" /> : 'Confirmar y enviar'}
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

            <Input
              label="Email del destinatario"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => setTouched((current) => ({ ...current, email: true }))}
              error={touched.email ? emailError : undefined}
            />

            <Select
              label="Moneda"
              options={currencyOptions}
              value={currency}
              onChange={(event) => setCurrency(event.target.value as Currency)}
            />

            <Input
              label="Monto"
              inputMode="decimal"
              placeholder="0,00"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              onBlur={() => setTouched((current) => ({ ...current, amount: true }))}
              error={touched.amount ? amountError : undefined}
              hint={available !== undefined ? `Disponible: ${formatMoney(available, currency)}` : undefined}
            />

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