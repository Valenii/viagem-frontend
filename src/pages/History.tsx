import { useState } from 'react'
import { getMovements } from '../api/services/wallet.ts'
import { Button } from '../components/ui/Button.tsx'
import { Card } from '../components/ui/Card.tsx'
import { Loading } from '../components/ui/Loading.tsx'
import { RetryNotice } from '../components/ui/RetryNotice.tsx'
import { Dropdown, type DropdownOption } from '../components/ui/Dropdown.tsx'
import { MovementList } from '../components/wallet/MovementList.tsx'
import {
  filterMovements,
  noFilters,
  type MovementFilters,
} from '../components/wallet/filterMovements.ts'
import { currencyOptions as walletCurrencies } from '../components/wallet/currencyOptions.ts'
import { useRequest } from '../hooks/useRequest.ts'

async function loadMovements() {
  return getMovements()
}

const typeOptions: DropdownOption[] = [
  { value: 'ALL', label: 'Todas' },
  { value: 'buy', label: 'Compra' },
  { value: 'sell', label: 'Venta' },
  { value: 'swap', label: 'Intercambio' },
  { value: 'deposit', label: 'Depósito' },
  { value: 'transfer_sent', label: 'Transferencia enviada' },
  { value: 'transfer_received', label: 'Transferencia recibida' },
]

const currencyOptions: DropdownOption[] = [{ value: 'ALL', label: 'Todas' }, ...walletCurrencies]

export function History() {
  const { data: movements, error, retry } = useRequest(loadMovements)
  const [filters, setFilters] = useState<MovementFilters>(noFilters)

  const visibleMovements = movements ? filterMovements(movements, filters) : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">Historial</h1>
        <p className="text-sm text-muted">Todos tus movimientos</p>
      </div>

      {error ? (
        <RetryNotice message={`No pudimos cargar tus movimientos. ${error}`} onRetry={retry} />
      ) : !movements ? (
        <div className="flex justify-center py-12">
          <Loading label="Cargando tus movimientos" size="lg" />
        </div>
      ) : movements.length === 0 ? (
        <Card as="section" className="px-6 py-8">
          <p className="text-center text-muted">Todavía no hiciste operaciones.</p>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Dropdown
              label="Tipo de operación"
              options={typeOptions}
              value={filters.operation}
              onChange={(operation) =>
                setFilters({ ...filters, operation: operation as MovementFilters['operation'] })
              }
            />
            <Dropdown
              label="Moneda"
              options={currencyOptions}
              value={filters.currency}
              onChange={(currency) => setFilters({ ...filters, currency: currency as MovementFilters['currency'] })}
            />
          </div>

          <Card as="section" className="px-6 py-2">
            {visibleMovements.length === 0 ? (
              <div className="flex flex-col items-center gap-4 py-6">
                <p className="text-center text-muted">No hay movimientos con estos filtros.</p>
                <Button variant="secondary" onClick={() => setFilters(noFilters)}>
                  Limpiar filtros
                </Button>
              </div>
            ) : (
              <MovementList movements={visibleMovements} />
            )}
          </Card>
        </>
      )}
    </div>
  )
}