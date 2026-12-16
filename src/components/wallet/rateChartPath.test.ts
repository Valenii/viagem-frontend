import { describe, expect, it } from 'vitest'
import { areaPath, linePath, nearestIndex, niceScale, percentChange, toPoints } from './rateChartPath.ts'

describe('niceScale', () => {
  it('arma una escala con números redondos que cubre todos los valores', () => {
    const scale = niceScale(1546.54, 1629.45)

    expect(scale.low).toBeLessThanOrEqual(1546.54)
    expect(scale.high).toBeGreaterThanOrEqual(1629.45)
    expect(scale.ticks).toEqual([1550, 1575, 1600, 1625])
  })

  it('si todos los valores son iguales igual arma una escala', () => {
    const scale = niceScale(100, 100)

    expect(scale.low).toBeLessThan(100)
    expect(scale.high).toBeGreaterThan(100)
  })
})

describe('toPoints, linePath y areaPath', () => {
  const scale = { low: 0, high: 100, ticks: [0, 50, 100] }

  it('ubica el valor más bajo abajo y el más alto arriba, de izquierda a derecha', () => {
    const points = toPoints([0, 100, 50], scale, 200, 100)

    expect(points).toEqual([
      { x: 0, y: 100 },
      { x: 100, y: 0 },
      { x: 200, y: 50 },
    ])
    expect(linePath(points)).toBe('M0 100 L100 0 L200 50')
  })

  it('el área cierra la línea contra el borde de abajo', () => {
    const points = toPoints([0, 100], scale, 200, 100)

    expect(areaPath(points, 100)).toBe('M0 100 L200 0 L200 100 L0 100 Z')
  })
})

describe('nearestIndex', () => {
  it('elige el dato más cercano a la posición del puntero', () => {
    expect(nearestIndex(0, 31)).toBe(0)
    expect(nearestIndex(0.5, 31)).toBe(15)
    expect(nearestIndex(1, 31)).toBe(30)
    expect(nearestIndex(1.4, 31)).toBe(30)
  })
})

describe('percentChange', () => {
  it('calcula cuánto subió o bajó en porcentaje', () => {
    expect(percentChange(100, 110)).toBeCloseTo(10)
    expect(percentChange(200, 150)).toBeCloseTo(-25)
  })

  it('con un valor inicial de 0 devuelve 0', () => {
    expect(percentChange(0, 10)).toBe(0)
  })
})
