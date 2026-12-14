import { Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout.tsx'
import { AuthLayout } from './components/layout/AuthLayout.tsx'
import { useAuth } from './hooks/useAuth.ts'
import { Assistant } from './pages/Assistant.tsx'
import { Deposit } from './pages/Deposit.tsx'
import { History } from './pages/History.tsx'
import { Home } from './pages/Home.tsx'
import { Landing } from './pages/Landing.tsx'
import { Login } from './pages/Login.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { Register } from './pages/Register.tsx'
import { Trade } from './pages/Trade.tsx'
import { Transfer } from './pages/Transfer.tsx'
import { ProtectedRoute } from './routes/ProtectedRoute.tsx'
import { PublicOnlyRoute } from './routes/PublicOnlyRoute.tsx'

export default function App() {
  const { logout } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout onLogout={logout} />}>
          <Route path="/dashboard" element={<Home />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/deposit" element={<Deposit />} />
          <Route path="/history" element={<History />} />
          <Route path="/assistant" element={<Assistant />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}