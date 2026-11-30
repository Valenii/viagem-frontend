import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App.tsx'
import { AuthProvider } from '../context/AuthProvider.tsx'
import { respondWith } from '../test/apiMock.ts'

function renderRegister() {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
  return userEvent.setup()
}

async function fillAndSubmit(user: UserEvent) {
  await user.type(screen.getByLabelText('Nombre'), 'Ana')
  await user.type(screen.getByLabelText('Apellido'), 'Pérez')
  await user.type(screen.getByLabelText('Email'), 'ana@mail.com')
  await user.type(screen.getByLabelText('Contraseña'), 'clave123')
  await user.type(screen.getByLabelText('Confirmar contraseña'), 'clave123')
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }))
}

describe('Register', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('con datos correctos lleva a Ingresar con el aviso de cuenta creada', async () => {
    const adapter = respondWith(201, { message: 'Registro recibido. Ya podés iniciar sesión.' })
    const user = renderRegister()

    await fillAndSubmit(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Ingresar' })).toBeInTheDocument()
    expect(screen.getByText('Cuenta creada. Ya podés ingresar.')).toBeInTheDocument()
    expect(adapter.mock.calls[0][0].url).toBe('/auth/register')
    expect(JSON.parse(adapter.mock.calls[0][0].data)).toEqual({
      firstName: 'Ana',
      lastName: 'Pérez',
      email: 'ana@mail.com',
      password: 'clave123',
    })
  })

  it('si el back rechaza los datos muestra su mensaje', async () => {
    respondWith(400, { error: 'El email no es válido' })
    const user = renderRegister()

    await fillAndSubmit(user)

    expect(await screen.findByRole('alert')).toHaveTextContent('El email no es válido')
    expect(screen.getByRole('heading', { level: 1, name: 'Crear cuenta' })).toBeInTheDocument()
  })
})
