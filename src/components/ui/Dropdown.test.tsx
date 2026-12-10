import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Dropdown, type DropdownOption } from './Dropdown.tsx'

const options: DropdownOption[] = [
  { value: 'ARS', label: 'ARS', description: 'Peso argentino', badge: 'ARS' },
  { value: 'USD', label: 'USD', description: 'Dólar estadounidense', badge: 'USD' },
  { value: 'EUR', label: 'EUR', description: 'Euro', badge: 'EUR' },
]

function Harness({ onChange = () => {} }: { onChange?: (value: string) => void }) {
  const [value, setValue] = useState('ARS')
  return (
    <div>
      <Dropdown
        label="Moneda"
        options={options}
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
      <p>Afuera</p>
    </div>
  )
}

describe('Dropdown', () => {
  it('muestra la etiqueta y la opción elegida, con la lista cerrada', () => {
    render(<Harness />)

    const combobox = screen.getByRole('combobox', { name: 'Moneda' })
    expect(combobox).toHaveTextContent('ARS')
    expect(combobox).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('al tocarlo abre la lista con todas las opciones y marca la elegida', async () => {
    render(<Harness />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Moneda' }))

    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(screen.getByRole('option', { name: /^ARS/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: /Dólar estadounidense/ })).toBeInTheDocument()
  })

  it('elegir una opción la cambia, avisa y cierra la lista', async () => {
    const onChange = vi.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Moneda' }))
    await userEvent.click(screen.getByRole('option', { name: /^EUR/ }))

    expect(onChange).toHaveBeenCalledWith('EUR')
    expect(screen.getByRole('combobox', { name: 'Moneda' })).toHaveTextContent('EUR')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('se maneja con el teclado: flechas, Enter y Escape', async () => {
    render(<Harness />)
    const combobox = screen.getByRole('combobox', { name: 'Moneda' })

    combobox.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(combobox).toHaveTextContent('USD')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await userEvent.keyboard('{ArrowDown}{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(combobox).toHaveTextContent('USD')
  })

  it('se cierra al tocar afuera', async () => {
    render(<Harness />)

    await userEvent.click(screen.getByRole('combobox', { name: 'Moneda' }))
    await userEvent.click(screen.getByText('Afuera'))

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
