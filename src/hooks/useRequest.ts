import { useCallback, useEffect, useState } from 'react'
import { toApiError } from '../api/errors.ts'

interface RequestState<T> {
  data?: T
  error?: string
  loading: boolean
}

export function useRequest<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<RequestState<T>>({ loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    fetcher()
      .catch(() => fetcher())
      .then((data) => {
        if (active) setState({ data, loading: false })
      })
      .catch((error: unknown) => {
        if (active) setState({ error: toApiError(error).message, loading: false })
      })
    return () => {
      active = false
    }
  }, [fetcher, attempt])

  const retry = useCallback(() => {
    setState({ loading: true })
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}
