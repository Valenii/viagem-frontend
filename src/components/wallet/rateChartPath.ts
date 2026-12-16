export interface Scale {
  low: number
  high: number
  ticks: number[]
}

export interface Point {
  x: number
  y: number
}

function niceStep(rawStep: number) {
  const power = 10 ** Math.floor(Math.log10(rawStep))
  const fraction = rawStep / power
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return nice * power
}

export function niceScale(min: number, max: number, intervals = 4): Scale {
  if (min === max) {
    const padding = Math.abs(min) * 0.01 || 1
    return niceScale(min - padding, max + padding, intervals)
  }
  const padding = (max - min) * 0.08
  const low = min - padding
  const high = max + padding
  const step = niceStep((max - min) / intervals)
  const ticks: number[] = []
  for (let value = Math.ceil(low / step) * step; value <= high; value += step) {
    ticks.push(Number(value.toFixed(10)))
  }
  return { low, high, ticks }
}

export function toPoints(values: number[], scale: Scale, width: number, height: number): Point[] {
  const range = scale.high - scale.low || 1
  const stepX = values.length > 1 ? width / (values.length - 1) : 0
  return values.map((value, index) => ({
    x: Number((index * stepX).toFixed(2)),
    y: Number(((1 - (value - scale.low) / range) * height).toFixed(2)),
  }))
}

export function linePath(points: Point[]) {
  return points.map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
}

export function areaPath(points: Point[], height: number) {
  const last = points[points.length - 1]
  return `${linePath(points)} L${last.x} ${height} L${points[0].x} ${height} Z`
}

export function nearestIndex(ratio: number, count: number) {
  if (count <= 1) return 0
  return Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1))))
}

export function percentChange(first: number, last: number) {
  if (first === 0) return 0
  return ((last - first) / first) * 100
}
