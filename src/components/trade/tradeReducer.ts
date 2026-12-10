import type { Currency } from '../../types/money.ts'
import type { TradePreview, TradeResult } from '../../types/trade.ts'

export type TradeState = {
  from: Currency
  to: Currency
  amount: string
  touched: boolean
  preview?: TradePreview
  previewLoading: boolean
  previewError?: string
  status: 'editing' | 'reviewing' | 'confirming' | 'done'
  confirmError?: string
  rateChanged: boolean
  result?: TradeResult
}

export type TradeAction =
  | { type: 'setFrom'; currency: Currency }
  | { type: 'setTo'; currency: Currency }
  | { type: 'swap' }
  | { type: 'setAmount'; amount: string }
  | { type: 'blurAmount' }
  | { type: 'previewStart' }
  | { type: 'previewSuccess'; preview: TradePreview }
  | { type: 'previewFailure'; message: string }
  | { type: 'review' }
  | { type: 'back' }
  | { type: 'confirmStart' }
  | { type: 'confirmSuccess'; result: TradeResult }
  | { type: 'confirmFailure'; message: string }
  | { type: 'rateChanged'; preview: TradePreview }
  | { type: 'reset' }

export function initialTradeState(from: Currency, to: Currency): TradeState {
  return {
    from,
    to: from === to ? (from === 'ARS' ? 'USD' : 'ARS') : to,
    amount: '',
    touched: false,
    previewLoading: false,
    status: 'editing',
    rateChanged: false,
  }
}

const cleared = {
  preview: undefined,
  previewLoading: false,
  previewError: undefined,
  confirmError: undefined,
  rateChanged: false,
}

export function tradeReducer(state: TradeState, action: TradeAction): TradeState {
  switch (action.type) {
    case 'setFrom':
      return {
        ...state,
        ...cleared,
        from: action.currency,
        to: action.currency === state.to ? state.from : state.to,
      }
    case 'setTo':
      return {
        ...state,
        ...cleared,
        to: action.currency,
        from: action.currency === state.from ? state.to : state.from,
      }
    case 'swap':
      return { ...state, ...cleared, from: state.to, to: state.from }
    case 'setAmount':
      return { ...state, ...cleared, amount: action.amount }
    case 'blurAmount':
      return { ...state, touched: true }
    case 'previewStart':
      return { ...state, previewLoading: true, previewError: undefined }
    case 'previewSuccess':
      return { ...state, previewLoading: false, preview: action.preview }
    case 'previewFailure':
      return { ...state, previewLoading: false, preview: undefined, previewError: action.message }
    case 'review':
      return { ...state, status: 'reviewing', confirmError: undefined, rateChanged: false }
    case 'back':
      return { ...state, status: 'editing', rateChanged: false }
    case 'confirmStart':
      return { ...state, status: 'confirming', confirmError: undefined, rateChanged: false }
    case 'confirmSuccess':
      return { ...state, status: 'done', result: action.result }
    case 'confirmFailure':
      return { ...state, status: 'editing', confirmError: action.message }
    case 'rateChanged':
      return { ...state, status: 'reviewing', preview: action.preview, rateChanged: true }
    case 'reset':
      return initialTradeState(state.from, state.to)
  }
}
