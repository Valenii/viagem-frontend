import { useEffect, useReducer, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { toApiError } from '../api/errors.ts'
import { confirmTrade, getPreview } from '../api/services/trade.ts'
import { getWalletSummary } from '../api/services/wallet.ts'
import { TradeDetail } from '../components/trade/TradeDetail.tsx'
import { TradeDone } from '../components/trade/TradeDone.tsx'
import { TradeReview } from '../components/trade/TradeReview.tsx'
import { operationLabels, operationOf } from '../components/trade/operation.ts'
import { initialTradeState, tradeReducer } from '../components/trade/tradeReducer.ts'
import { parseAmount, validateAmount } from '../components/trade/validateAmount.ts'
import { Button } from '../components/ui/Button.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Notice } from '../components/ui/Notice.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { Dropdown } from '../components/ui/Dropdown.tsx'
import { formatMoney } from '../components/ui/formatMoney.ts'
import { currencyOptions } from '../components/wallet/currencyOptions.ts'
import { useRequest } from '../hooks/useRequest.ts'
import type { Currency } from '../types/money.ts'
import type { TradePreview } from '../types/trade.ts'

const currencies: Currency[] = ['ARS', 'USD', 'EUR']

const PREVIEW_DELAY_MS = 400

function isCurrency(value: string | null): value is Currency {
  return currencies.includes(value as Currency)
}

function previewFromConflict(data: unknown): TradePreview | undefined {
  if (typeof data === 'object' && data !== null && 'preview' in data) {
    return data.preview as TradePreview
  }
  return undefined
}

async function loadBalances() {
  const summary = await getWalletSummary()
  return summary.balances
}

export function Trade() {
  const [params] = useSearchParams()
  const fromParam = params.get('from')
  const toParam = params.get('to')
  const [state, dispatch] = useReducer(tradeReducer, undefined, () =>
    initialTradeState(isCurrency(fromParam) ? fromParam : 'ARS', isCurrency(toParam) ? toParam : 'USD'),
  )
  const { data: balances, error: balancesError, retry } = useRequest(loadBalances)

  const operation = operationOf(state.from, state.to)
  const available = balances
    ? Number(balances.find((balance) => balance.currency === state.from)?.amount ?? 0)
    : undefined
  const amountError = validateAmount(state.amount, available, state.from)
  const amount = amountError ? null : parseAmount(state.amount)
  const showAmountError = state.touched || (state.amount !== '' && amountError !== 'Ingresá un monto')
  const shownAmountError = showAmountError ? amountError : undefined

  useEffect(() => {
    if (state.status !== 'editing' || amount === null) return
    let active = true
    const timer = setTimeout(() => {
      dispatch({ type: 'previewStart' })
      getPreview(state.from, state.to, amount)
        .then((preview) => {
          if (active) dispatch({ type: 'previewSuccess', preview })
        })
        .catch((error: unknown) => {
          if (active) dispatch({ type: 'previewFailure', message: toApiError(error).message })
        })
    }, PREVIEW_DELAY_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [state.from, state.to, amount, state.status])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    dispatch({ type: 'blurAmount' })
    if (amount === null || !state.preview || state.previewLoading) return
    dispatch({ type: 'review' })
  }

  async function handleConfirm() {
    if (amount === null || !state.preview) return
    dispatch({ type: 'confirmStart' })
    try {
      const result = await confirmTrade({ from: state.from, to: state.to, amount, rate: state.preview.rate })
      dispatch({ type: 'confirmSuccess', result })
    } catch (requestError) {
      const apiError = toApiError(requestError)
      const newPreview = apiError.status === 409 ? previewFromConflict(apiError.data) : undefined
      if (newPreview) {
        dispatch({ type: 'rateChanged', preview: newPreview })
      } else {
        dispatch({ type: 'confirmFailure', message: apiError.message })
      }
    }
  }

  const converted = amount !== null && state.preview ? formatMoney(state.preview.converted, state.to).replace(`${state.to} `, '') : '—'
  const canConfirm = amount !== null && Boolean(state.preview) && !state.previewLoading && state.status === 'editing'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Operar</h1>
        <p className="text-sm text-muted">
          <span className="font-semibold text-main">{operationLabels[operation]}</span> · Sin comisión
        </p>
      </div>

      {state.status === 'done' && state.result ? (
        <TradeDone result={state.result} onAgain={() => dispatch({ type: 'reset' })} />
      ) : (state.status === 'reviewing' || state.status === 'confirming') && state.preview ? (
        <TradeReview
          preview={state.preview}
          confirming={state.status === 'confirming'}
          rateChanged={state.rateChanged}
          onConfirm={handleConfirm}
          onBack={() => dispatch({ type: 'back' })}
        />
      ) : (
        <Card as="section" className="max-w-xl p-6">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {balancesError && (
              <RetryNotice message={`No pudimos cargar tus saldos. ${balancesError}`} onRetry={retry} />
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="trade-amount" className="text-sm font-medium text-main">
                Pagás
              </label>
              <div
                className={[
                  'flex h-[54px] items-center gap-2 rounded-xl border bg-surface pl-4 pr-1 focus-within:ring-2 focus-within:ring-primary',
                  shownAmountError ? 'border-error' : 'border-line-strong',
                ].join(' ')}
              >
                <input
                  id="trade-amount"
                  inputMode="decimal"
                  placeholder="0,00"
                  autoComplete="off"
                  value={state.amount}
                  onChange={(event) => dispatch({ type: 'setAmount', amount: event.target.value })}
                  onBlur={() => dispatch({ type: 'blurAmount' })}
                  aria-invalid={shownAmountError ? true : undefined}
                  aria-describedby="trade-amount-message"
                  className="h-full min-w-0 flex-1 bg-transparent text-xl font-semibold tabular-nums text-main placeholder:text-faint focus-visible:outline-none"
                />
                <Dropdown
                  variant="inline"
                  label="Moneda que pagás"
                  options={currencyOptions}
                  value={state.from}
                  onChange={(currency) => dispatch({ type: 'setFrom', currency: currency as Currency })}
                />
              </div>
              <p
                id="trade-amount-message"
                className={shownAmountError ? 'text-sm text-error' : 'text-sm text-muted'}
              >
                {shownAmountError ??
                  (available !== undefined ? `Disponible: ${formatMoney(available, state.from)}` : '')}
              </p>
            </div>

            <div className="flex justify-center">
              <Button
                variant="secondary"
                aria-label="Invertir monedas"
                onClick={() => dispatch({ type: 'swap' })}
                className="px-4"
              >
                ⇅
              </Button>
            </div>

            <div className="flex flex-col gap-1.5">
              <p id="trade-receive-label" className="text-sm font-medium text-main">
                Recibís
              </p>
              <div className="flex h-[54px] items-center gap-2 rounded-xl border border-line bg-surface-2 pl-4 pr-1">
                <output
                  aria-labelledby="trade-receive-label"
                  aria-live="polite"
                  className="min-w-0 flex-1 truncate text-xl font-semibold tabular-nums"
                >
                  {state.previewLoading ? 'Calculando…' : converted}
                </output>
                <Dropdown
                  variant="inline"
                  label="Moneda que recibís"
                  options={currencyOptions}
                  value={state.to}
                  onChange={(currency) => dispatch({ type: 'setTo', currency: currency as Currency })}
                />
              </div>
            </div>

            {state.preview && amount !== null && <TradeDetail preview={state.preview} />}

            {state.previewError && <Notice variant="error">{state.previewError}</Notice>}
            {state.confirmError && <Notice variant="error">{state.confirmError}</Notice>}

            <Button type="submit" variant="accent" size="lg" fullWidth disabled={!canConfirm}>
              Continuar
            </Button>
          </form>
        </Card>
      )}
    </div>
  )
}
