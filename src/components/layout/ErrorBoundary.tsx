import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '../ui/Button.tsx'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main role="alert" className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 p-4">
        <h1 className="text-3xl">Algo salió mal</h1>
        <p className="text-muted">
          Tuvimos un error inesperado al mostrar esta pantalla. Volvé a cargar la página para seguir.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => window.location.reload()}>Volver a cargar</Button>
          <a href="/" className="font-semibold text-primary underline">
            Ir al inicio
          </a>
        </div>
      </main>
    )
  }
}
