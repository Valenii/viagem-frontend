import { describe, expect, it } from 'vitest'
import { formatMovementDate } from './formatMovementDate.ts'

const now = new Date(2026, 10, 30, 18, 0)

describe('formatMovementDate', () => {
  it('si es de hoy muestra "Hoy" y la hora', () => {
    expect(formatMovementDate(new Date(2026, 10, 30, 16, 20).toISOString(), now)).toBe('Hoy 16:20')
  })

  it('si es de otro día muestra la fecha completa y la hora', () => {
    expect(formatMovementDate(new Date(2026, 10, 29, 14, 5).toISOString(), now)).toBe('29/11/2026 14:05')
  })

  it('usa formato de 24 horas', () => {
    expect(formatMovementDate(new Date(2026, 10, 30, 0, 5).toISOString(), now)).toBe('Hoy 00:05')
  })
})
