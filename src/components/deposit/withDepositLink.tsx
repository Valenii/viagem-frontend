import { Link } from 'react-router'

export function withDepositLink(error: string | undefined) {
  if (!error?.startsWith('No tenés saldo suficiente')) return error
  return (
    <>
      {`${error}. `}
      <Link to="/deposit" className="font-semibold underline">
        Depositar
      </Link>
    </>
  )
}
