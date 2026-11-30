import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { toApiError } from '../api/errors.ts'
import { login } from '../api/services/auth.ts'
import { LoginForm } from '../components/auth/LoginForm.tsx'
import { Notice } from '../components/ui/Notice.tsx'
import { useAuth } from '../hooks/useAuth.ts'
import type { LoginValues } from '../types/auth.ts'

function readState(state: unknown) {
  if (typeof state !== 'object' || state === null) return { from: '/', registered: false }
  const from = 'from' in state && typeof state.from === 'string' ? state.from : '/'
  const registered = 'registered' in state && state.registered === true
  return { from, registered }
}

export function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { from, registered } = readState(location.state)
  const [error, setError] = useState<string>()

  async function handleSubmit(values: LoginValues) {
    setError(undefined)
    try {
      const { token } = await login(values)
      signIn(token)
      navigate(from, { replace: true })
    } catch (requestError) {
      setError(toApiError(requestError).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="text-2xl">Ingresar</h1>
      {registered && !error && <Notice>Cuenta creada. Ya podés ingresar.</Notice>}
      <LoginForm onSubmit={handleSubmit} error={error} />
    </div>
  )
}
