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
    this.version(2)
      .stores({
        properties:
          'id, &normalizedTradeMeUrl, archived, rating, weeklyRent, createdAt, updatedAt',
      })
      .upgrade((transaction) =>
        transaction
          .table<Property>('properties')
          .toCollection()
          .modify((property) => {
            if (!property.contactStatus) property.contactStatus = 'not_contacted'
          }),
      )
  }
}

export const db = new RentalTrackerDatabase()
