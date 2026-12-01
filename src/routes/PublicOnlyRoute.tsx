import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth.ts'
import { redirectPath } from './redirectPath.ts'

export function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) {
    return <Navigate to={redirectPath(location.state)} replace />
  }

  return <Outlet />
}
