import { Notice } from '../components/ui/Notice.tsx'

export function Trade() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl">Operar</h1>
      <Notice>Esta sección se está integrando con el servidor.</Notice>
    </div>
  )
}
