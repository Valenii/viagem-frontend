import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../api/client.ts'
import { tokenStorage } from '../api/tokenStorage.ts'
import { AuthContext } from './authContext.ts'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(tokenStorage.get)
  const [sessionExpired, setSessionExpired] = useState(false)

  const signIn = useCallback((newToken: string) => {
    tokenStorage.set(newToken)
    setToken(newToken)
    setSessionExpired(false)
  }, [])

  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    setSessionExpired(false)
  }, [])

  const expireSession = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    setSessionExpired(true)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(expireSession)
    return () => setUnauthorizedHandler(() => {})
  }, [expireSession])

  const value = useMemo(
    () => ({ token, isAuthenticated: token !== null, sessionExpired, signIn, logout }),
    [token, sessionExpired, signIn, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
