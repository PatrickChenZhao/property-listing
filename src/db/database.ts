import Dexie, { type EntityTable } from 'dexie'
import type { Property } from '../types/property'

class RentalTrackerDatabase extends Dexie {
  properties!: EntityTable<Property, 'id'>

  constructor() {
    super('RentalTrackerDatabase')
    this.version(1).stores({
      properties:
        'id, &normalizedTradeMeUrl, archived, rating, weeklyRent, createdAt, updatedAt',
    })
  }
}

export const db = new RentalTrackerDatabase()
