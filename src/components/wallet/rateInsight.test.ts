import { describe, expect, it } from 'vitest'
import { rateInsight } from './rateInsight.ts'

describe('rateInsight', () => {
  it('cuenta cuánto subió el dólar y cómo está frente al promedio', () => {
    const insight = rateInsight('USD', 'ARS', [1546.54, 1590, 1629.45], 30)

    expect(insight.headline).toBe('El dólar subió 5,4 % frente al peso en 30 días.')
    expect(insight.versusAverage).toBe('Hoy está 2,6 % por encima del promedio de estos 30 días.')
  })

  it('cuando baja lo dice', () => {
    const insight = rateInsight('USD', 'EUR', [0.95, 0.9, 0.855], 7)

    expect(insight.headline).toBe('El dólar bajó 10,0 % frente al euro en 7 días.')
    expect(insight.versusAverage).toBe('Hoy está 5,2 % por debajo del promedio de estos 7 días.')
  })

  it('si casi no se movió lo dice', () => {
    const insight = rateInsight('EUR', 'ARS', [1750, 1750.2, 1750], 30)

    expect(insight.headline).toBe('El euro se mantuvo estable frente al peso en 30 días.')
    expect(insight.versusAverage).toBe('Hoy está cerca del promedio de estos 30 días.')
  })
})
