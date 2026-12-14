import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiClient } from '../api/client.ts'
import { tokenStorage } from '../api/tokenStorage.ts'
import { useAuth } from '../hooks/useAuth.ts'
import { respondWith } from '../test/apiMock.ts'
import { AuthProvider } from './AuthProvider.tsx'

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('arranca sin sesión si no hay token guardado', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.token).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('arranca con sesión si hay un token guardado', () => {
    tokenStorage.set('token-de-prueba')

    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.token).toBe('token-de-prueba')
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('signIn guarda el token y logout lo borra', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    act(() => result.current.signIn('token-nuevo'))
    expect(result.current.isAuthenticated).toBe(true)
    expect(tokenStorage.get()).toBe('token-nuevo')

    act(() => result.current.logout())
    expect(result.current.isAuthenticated).toBe(false)
    expect(tokenStorage.get()).toBeNull()
  })

  it('cierra la sesión si un pedido con token responde 401', async () => {
    tokenStorage.set('token-vencido')
    respondWith(401, { error: 'Token inválido o vencido' })
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(() => apiClient.get('/auth/me').catch(() => {}))

    expect(result.current.isAuthenticated).toBe(false)
    expect(tokenStorage.get()).toBeNull()
    expect(result.current.sessionExpired).toBe(true)
  })

  it('cerrar sesión a mano no la marca como vencida, y volver a ingresar borra la marca', async () => {
    tokenStorage.set('token-vencido')
    respondWith(401, { error: 'Token inválido o vencido' })
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(() => apiClient.get('/auth/me').catch(() => {}))
    act(() => result.current.signIn('token-nuevo'))
    expect(result.current.sessionExpired).toBe(false)

    act(() => result.current.logout())
    expect(result.current.sessionExpired).toBe(false)
  })

  it('useAuth fuera de AuthProvider avisa con un error', () => {
    expect(() => renderHook(() => useAuth())).toThrow('useAuth tiene que usarse dentro de AuthProvider')
  })
})
