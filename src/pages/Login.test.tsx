import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { tokenStorage } from '../api/tokenStorage.ts'
import { AuthProvider } from '../context/AuthProvider.tsx'
import { failWithoutResponse, respondWith } from '../test/apiMock.ts'

const loginResponse = {
  token: 'token-de-prueba',
  user: { id: '1', firstName: 'Ana', lastName: 'Pérez', email: 'ana@mail.com' },
}

function renderLogin(state?: unknown) {
  render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
  return userEvent.setup()
}

async function fillAndSubmit(user: UserEvent) {
  await user.type(screen.getByLabelText('Email'), 'ana@mail.com')
  await user.type(screen.getByLabelText('Contraseña'), 'clave123')
  await user.click(screen.getByRole('button', { name: 'Ingresar' }))
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('con datos correctos guarda el token y lleva al Dashboard', async () => {
    const adapter = respondWith(200, loginResponse)
    const user = renderLogin()

    await fillAndSubmit(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(tokenStorage.get()).toBe('token-de-prueba')
    expect(adapter.mock.calls[0][0].url).toBe('/auth/login')
    expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
      email: 'ana@mail.com',
      password: 'clave123',
    })
  })

  it('vuelve a la página que se quería ver', async () => {
    respondWith(200, loginResponse)
    const user = renderLogin({ from: '/history' })

    await fillAndSubmit(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Historial' })).toBeInTheDocument()
  })

  it('con datos incorrectos muestra el error del back y no guarda el token', async () => {
    respondWith(401, { error: 'Email o contraseña incorrectos' })
    const user = renderLogin()

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos')
    expect(screen.getByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
    expect(tokenStorage.get()).toBeNull()
  })

  it('sin conexión avisa que no se pudo conectar', async () => {
    failWithoutResponse()
    const user = renderLogin()

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No pudimos conectarnos con el servidor. Revisá tu conexión.',
    )
  })

  it('al llegar desde el registro avisa que la cuenta se creó', () => {
    renderLogin({ registered: true })

    expect(screen.getByText('Cuenta creada. Ya podés ingresar.')).toBeInTheDocument()
  })

  it('si la sesión vence, lleva a Ingresar y avisa por qué', async () => {
    tokenStorage.set('token-vencido')
    respondWith(401, { error: 'Token inválido o vencido' })
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByText('Tu sesión venció. Ingresá de nuevo.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
    expect(tokenStorage.get()).toBeNull()
  })

  it('si entrás a Ingresar sin que haya vencido nada, no muestra el aviso', () => {
    renderLogin()

    expect(screen.queryByText('Tu sesión venció. Ingresá de nuevo.')).not.toBeInTheDocument()
  })
})
