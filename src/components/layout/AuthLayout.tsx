import { Outlet } from 'react-router'
import { Logo } from '../ui/Logo.tsx'
import { ThemeToggle } from '../ui/ThemeToggle.tsx'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-page text-main">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-4 py-4">
        <Logo withText />
        <ThemeToggle variant="icon" />
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4">
        <Outlet />
      </main>
    </div>
  )
}