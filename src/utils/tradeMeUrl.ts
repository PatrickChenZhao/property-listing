export function normalizeTradeMeUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''

  try {
    const url = new URL(trimmed)
    url.hash = ''
    url.search = ''
    url.hostname = url.hostname.toLowerCase()
    url.protocol = url.protocol.toLowerCase()
    url.pathname = url.pathname.replace(/\/+$/, '') || '/'
    return url.toString().replace(/\/$/, '')
  } catch {
    return trimmed.replace(/[?#].*$/, '').replace(/\/+$/, '')
  }
}

export function isValidTradeMeUrl(value: string): boolean {
  try {
    const url = new URL(value.trim())
    const host = url.hostname.toLowerCase()
    const validHost = host === 'trademe.co.nz' || host.endsWith('.trademe.co.nz')
    const path = url.pathname.replace(/\/+$/, '')
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      validHost &&
      path.length > 1 &&
      path !== '/a/property/residential/rent'
    )
  } catch {
    return false
  }
}
