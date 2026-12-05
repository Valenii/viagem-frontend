import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/errors.ts'
import { useRequest } from './useRequest.ts'

describe('useRequest', () => {
  it('devuelve los datos cuando el pedido sale bien', async () => {
    const fetcher = vi.fn().mockResolvedValue('datos')
    const { result } = renderHook(() => useRequest(fetcher))

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.data).toBe('datos'))
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeUndefined()
  })

  it('si el primer intento falla, reintenta solo una vez', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('falla')).mockResolvedValue('datos')
    const { result } = renderHook(() => useRequest(fetcher))

    await waitFor(() => expect(result.current.data).toBe('datos'))
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('si fallan los dos intentos, devuelve el mensaje del error', async () => {
    const fetcher = vi.fn().mockRejectedValue(new ApiError('No pudimos conectarnos con el servidor.', null))
    const { result } = renderHook(() => useRequest(fetcher))

    await waitFor(() => expect(result.current.error).toBe('No pudimos conectarnos con el servidor.'))
    expect(result.current.loading).toBe(false)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('retry vuelve a pedir los datos', async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error('falla'))
      .mockRejectedValueOnce(new Error('falla'))
      .mockResolvedValue('datos')
    const { result } = renderHook(() => useRequest(fetcher))

    await waitFor(() => expect(result.current.error).toBeDefined())
    act(() => result.current.retry())
    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.data).toBe('datos'))
    expect(result.current.error).toBeUndefined()
  })
})
