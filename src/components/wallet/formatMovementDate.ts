const dayFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatMovementDate(value: string, now = new Date()) {
  const date = new Date(value)
  const time = timeFormatter.format(date)
  if (date.toDateString() === now.toDateString()) return `Hoy ${time}`
  return `${dayFormatter.format(date)} ${time}`
}
