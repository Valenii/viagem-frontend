import { ButtonLink } from '../components/ui/ButtonLink.tsx'

export function Landing() {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 p-4">
      <h1 className="text-3xl">Viagem</h1>
      <div className="flex flex-col gap-3">
        <ButtonLink to="/register" variant="accent" size="lg" fullWidth>
          Crear cuenta gratis
        </ButtonLink>
        <ButtonLink to="/login" variant="secondary" size="lg" fullWidth>
          Ingresar
        </ButtonLink>
      </div>
    </main>
  )
}
