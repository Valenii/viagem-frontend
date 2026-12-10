import { describe, expect, it } from 'vitest'
import type { TradePreview, TradeResult } from '../../types/trade.ts'
import { initialTradeState, tradeReducer, type TradeState } from './tradeReducer.ts'

const preview: TradePreview = {
  from: 'USD',
  to: 'ARS',
  rate: 1552.64,
  source: 'frankfurter',
  updatedAt: '2026-12-09T16:20:00.000Z',
  amount: 100,
  converted: 155264,
}

const result: TradeResult = {
  transaction: {
    id: '1',
    operation: 'sell',
    from: 'USD',
    to: 'ARS',
    amount: 100,
    converted: 155264,
    rate: 1552.64,
    createdAt: '2026-12-09T16:20:05.000Z',
  },
  balances: [],
}

function withPreview(): TradeState {
  return { ...initialTradeState('USD', 'ARS'), amount: '100', preview }
}

describe('tradeReducer', () => {
  it('arranca sin monto, editando y con dos monedas distintas', () => {
    expect(initialTradeState('USD', 'USD')).toMatchObject({ from: 'USD', to: 'ARS', amount: '', status: 'editing' })
  })

  it('elegir como origen la moneda de destino las intercambia', () => {
    const state = tradeReducer(initialTradeState('ARS', 'USD'), { type: 'setFrom', currency: 'USD' })

    expect(state).toMatchObject({ from: 'USD', to: 'ARS' })
  })

  it('elegir como destino la moneda de origen las intercambia', () => {
    const state = tradeReducer(initialTradeState('ARS', 'USD'), { type: 'setTo', currency: 'ARS' })

    expect(state).toMatchObject({ from: 'USD', to: 'ARS' })
  })

  it('invertir cambia las monedas de lugar y borra la vista previa', () => {
    const state = tradeReducer(withPreview(), { type: 'swap' })

    expect(state).toMatchObject({ from: 'ARS', to: 'USD', amount: '100' })
    expect(state.preview).toBeUndefined()
  })

  it('cambiar el monto borra la vista previa y los errores anteriores', () => {
    const state = tradeReducer(
      { ...withPreview(), confirmError: 'Algo falló', rateChanged: true },
      { type: 'setAmount', amount: '200' },
    )

    expect(state).toMatchObject({ amount: '200', rateChanged: false })
    expect(state.preview).toBeUndefined()
    expect(state.confirmError).toBeUndefined()
  })

  it('la vista previa pasa por cargando, éxito o error', () => {
    const loading = tradeReducer(initialTradeState('USD', 'ARS'), { type: 'previewStart' })
    expect(loading.previewLoading).toBe(true)

    const ok = tradeReducer(loading, { type: 'previewSuccess', preview })
    expect(ok).toMatchObject({ previewLoading: false, preview })

    const failed = tradeReducer(loading, { type: 'previewFailure', message: 'Sin tasa' })
    expect(failed).toMatchObject({ previewLoading: false, previewError: 'Sin tasa' })
  })

  it('continuar pasa a revisar y volver regresa a editar', () => {
    const reviewing = tradeReducer({ ...withPreview(), confirmError: 'Algo falló' }, { type: 'review' })
    expect(reviewing).toMatchObject({ status: 'reviewing', amount: '100', preview })
    expect(reviewing.confirmError).toBeUndefined()

    const editing = tradeReducer(reviewing, { type: 'back' })
    expect(editing).toMatchObject({ status: 'editing', amount: '100', preview })
  })

  it('confirmar con éxito termina con el resultado', () => {
    const confirming = tradeReducer(withPreview(), { type: 'confirmStart' })
    expect(confirming.status).toBe('confirming')

    const done = tradeReducer(confirming, { type: 'confirmSuccess', result })
    expect(done).toMatchObject({ status: 'done', result })
  })

  it('si confirmar falla, vuelve a editar con el mensaje', () => {
    const state = tradeReducer(tradeReducer(withPreview(), { type: 'confirmStart' }), {
      type: 'confirmFailure',
      message: 'No tenés saldo suficiente en USD',
    })

    expect(state).toMatchObject({ status: 'editing', confirmError: 'No tenés saldo suficiente en USD' })
  })

  it('si la tasa cambió, muestra la vista previa nueva y lo marca', () => {
    const newPreview = { ...preview, rate: 1500, converted: 150000 }
    const state = tradeReducer(tradeReducer(withPreview(), { type: 'confirmStart' }), {
      type: 'rateChanged',
      preview: newPreview,
    })

    expect(state).toMatchObject({ status: 'reviewing', preview: newPreview, rateChanged: true })
  })

  it('hacer otra operación vuelve a empezar con las mismas monedas', () => {
    const state = tradeReducer({ ...withPreview(), status: 'done', result }, { type: 'reset' })

    expect(state).toEqual(initialTradeState('USD', 'ARS'))
  })
})
