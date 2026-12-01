import { Notice } from '../components/ui/Notice.tsx'

export function Assistant() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Asistente</h1>
      <Notice>Esta sección se está integrando con el servidor.</Notice>
    </div>
  )
}
