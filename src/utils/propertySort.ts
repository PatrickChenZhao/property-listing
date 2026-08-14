import type { Property } from '../types/property'

export function compareProperties(a: Property, b: Property): number {
  if (a.rating !== b.rating) return b.rating - a.rating

  if (a.weeklyRent === null && b.weeklyRent !== null) return 1
  if (a.weeklyRent !== null && b.weeklyRent === null) return -1
  if (a.weeklyRent !== b.weeklyRent) {
    return (a.weeklyRent ?? 0) - (b.weeklyRent ?? 0)
  }

  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
}

export function sortProperties(properties: Property[]): Property[] {
  return [...properties].sort(compareProperties)
}
