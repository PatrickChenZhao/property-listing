const dateFormatter = new Intl.DateTimeFormat('en-NZ', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat('en-NZ', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function parseDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }
  return new Date(value)
}

export function formatDate(value: string): string {
  return dateFormatter.format(parseDate(value))
}

export function formatViewingDate(value: string): string {
  const date = parseDate(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return dateFormatter.format(date)
  return `${dateFormatter.format(date)} · ${timeFormatter.format(date)}`
}

export function isoToDateInput(value: string | null): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function isoToTimeInput(value: string | null): string {
  if (!value || /^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const date = new Date(value)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(11, 16)
}

export function combineViewingDate(date: string, time: string): string | null {
  if (!date) return null
  if (!time) return date
  return new Date(`${date}T${time}`).toISOString()
}
