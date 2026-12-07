import { useState } from 'react'
import { useLocation } from 'react-router'
import { toApiError } from '../api/errors.ts'
import { login } from '../api/services/auth.ts'
import { LoginForm } from '../components/auth/LoginForm.tsx'
import { Notice } from '../components/ui/Notice.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import type { LoginValues } from '../types/auth.ts'

function cameFromRegister(state: unknown) {
  return typeof state === 'object' && state !== null && 'registered' in state && state.registered === true
}

export function Login() {
  const { signIn, sessionExpired } = useAuth()
  const location = useLocation()
  const registered = cameFromRegister(location.state)
  const [error, setError] = useState<string>()

  async function handleSubmit(values: LoginValues) {
    setError(undefined)
    try {
      const { token } = await login(values)
      signIn(token)
    } catch (requestError) {
      setError(toApiError(requestError).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="text-2xl">Ingresar</h1>
      {registered && !error && <Notice>Cuenta creada. Ya podés ingresar.</Notice>}
      {sessionExpired && !registered && !error && <Notice>Tu sesión venció. Ingresá de nuevo.</Notice>}
      <LoginForm onSubmit={handleSubmit} error={error} />
    </div>
  )
}
