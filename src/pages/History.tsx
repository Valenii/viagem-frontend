import { useEffect, useState } from 'react'
import { getWalletSummary } from '../api/services/wallet.ts'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { MovementList } from '../components/wallet/MovementList.tsx'
import type { Movement } from '../types/wallet.ts'

export function History() {
  const [movements, setMovements] = useState<Movement[]>()

  useEffect(() => {
    getWalletSummary().then((summary) => setMovements(summary.movements))
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Historial</h1>
        <p className="text-sm text-muted">Todas tus compras, ventas e intercambios</p>
      </div>

      {!movements ? (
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
