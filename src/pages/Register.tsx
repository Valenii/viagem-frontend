import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toApiError } from '../api/errors.ts'
import { register } from '../api/services/auth.ts'
import { RegisterForm } from '../components/auth/RegisterForm.tsx'
import type { RegisterValues } from '../types/auth.ts'

export function Register() {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()

  async function handleSubmit(values: RegisterValues) {
    setError(undefined)
    try {
      await register(values)
      navigate('/login', { state: { registered: true } })
    } catch (requestError) {
      setError(toApiError(requestError).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="text-2xl">Crear cuenta</h1>
      <RegisterForm onSubmit={handleSubmit} error={error} />
    </div>
  )
}
