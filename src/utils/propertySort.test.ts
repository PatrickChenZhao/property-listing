import { describe, expect, it } from 'vitest'
import type { Property } from '../types/property'
import { sortProperties } from './propertySort'

function property(
  id: string,
  rating: number,
  weeklyRent: number | null,
  createdAt: string,
): Property {
  return {
    id,
    address: id,
    tradeMeUrl: `https://www.trademe.co.nz/a/property/listing/${id}`,
    normalizedTradeMeUrl: `https://www.trademe.co.nz/a/property/listing/${id}`,
    weeklyRent,
    viewed: false,
    parking: false,
    furnished: false,
    rating,
    favourite: false,
    contactStatus: 'not_contacted',
    viewingDate: null,
    applicationDate: null,
    notes: '',
    archived: false,
    createdAt,
    updatedAt: createdAt,
  }
}

describe('sortProperties', () => {
  it('sorts by rating descending, then rent ascending, then newest createdAt', () => {
    const result = sortProperties([
      property('A', 5, 540, '2026-08-14T08:00:00.000Z'),
      property('B', 4, 700, '2026-08-14T08:00:00.000Z'),
      property('C', 5, 650, '2026-08-13T08:00:00.000Z'),
      property('D', 5, 650, '2026-08-14T08:00:00.000Z'),
    ])

    expect(result.map(({ id }) => id)).toEqual(['A', 'D', 'C', 'B'])
  })

  it('always prioritises rating over a higher rent', () => {
    const result = sortProperties([
      property('four-stars', 4, 1000, '2026-08-14T08:00:00.000Z'),
      property('five-stars', 5, 500, '2026-08-13T08:00:00.000Z'),
    ])

    expect(result[0].id).toBe('five-stars')
  })

  it('places missing rent after priced properties at the same rating', () => {
    const result = sortProperties([
      property('no-rent', 3, null, '2026-08-15T08:00:00.000Z'),
      property('priced', 3, 400, '2026-08-14T08:00:00.000Z'),
    ])

    expect(result.map(({ id }) => id)).toEqual(['priced', 'no-rent'])
  })
})
