export function getGoogleMapsUrl(address: string): string {
  const query = /\bauckland\b/i.test(address) ? address : `${address} Auckland`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
