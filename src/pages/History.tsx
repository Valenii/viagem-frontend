import { getWalletSummary } from '../api/services/wallet.ts'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { MovementList } from '../components/wallet/MovementList.tsx'
import { useRequest } from '../hooks/useRequest.ts'

async function loadMovements() {
  const summary = await getWalletSummary()
  return summary.movements
}

export function History() {
  const { data: movements, error, retry } = useRequest(loadMovements)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Historial</h1>
        <p className="text-sm text-muted">Todas tus compras, ventas e intercambios</p>
      </div>

      {error ? (
        <RetryNotice message={`No pudimos cargar tus movimientos. ${error}`} onRetry={retry} />
      ) : !movements ? (
        <div className="flex justify-center py-12">
          <Loading label="Cargando tus movimientos" size="lg" />
        </div>
      ) : (
        <Card as="section" className="px-6 py-2">
          <MovementList movements={movements} />
        </Card>
      )}
    </div>
  )
}
