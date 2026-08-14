import type { Property } from '../types/property'
import { formatDate, formatViewingDate } from '../utils/dateFormat'

export function getRatingText(rating: number): string {
  return `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`
}

export function buildPropertySummary(properties: Property[]): string {
  return properties
    .map((property) => {
      const lines = [property.address]
      const details: string[] = []
      if (property.weeklyRent !== null) details.push(`$${property.weeklyRent}/w`)
      if (property.parking) details.push('Parking')
      if (property.furnished) details.push('Furnished')
      if (details.length) lines.push(details.join(' · '))
      lines.push(getRatingText(property.rating))
      lines.push(property.viewed ? 'Viewed' : 'Not Viewed')
      if (property.applicationDate) {
        lines.push(`Applied: ${formatDate(property.applicationDate)}`)
      }
      if (property.viewingDate) {
        lines.push(`Viewing: ${formatViewingDate(property.viewingDate)}`)
      }
      if (property.notes.trim()) lines.push(property.notes.trim())
      lines.push(`Trade Me: ${property.tradeMeUrl}`)
      return lines.join('\n')
    })
    .join('\n\n')
}
