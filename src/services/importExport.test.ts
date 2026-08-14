import { describe, expect, it } from 'vitest'
import type { Property } from '../types/property'
import {
  blobToDataUrl,
  buildExportData,
  dataUrlToBlob,
  deserializeProperties,
  parseImportText,
} from './importExport'

const property: Property = {
  id: 'property-1',
  address: '53 Cook Street',
  tradeMeUrl: 'https://www.trademe.co.nz/a/property/residential/rent/listing/123456',
  normalizedTradeMeUrl: 'https://www.trademe.co.nz/a/property/residential/rent/listing/123456',
  weeklyRent: 540,
  viewed: true,
  parking: true,
  furnished: false,
  rating: 4,
  favourite: true,
  contactStatus: 'contacted',
  viewingDate: '2026-08-10T02:30:00.000Z',
  applicationDate: '2026-08-12',
  notes: 'Bright living room.',
  coverImage: new Blob([new Uint8Array([1, 2, 3, 250])], { type: 'image/jpeg' }),
  archived: false,
  createdAt: '2026-08-09T00:00:00.000Z',
  updatedAt: '2026-08-12T00:00:00.000Z',
}

describe('image data URL conversion', () => {
  it('round-trips blob bytes and MIME type', async () => {
    const dataUrl = await blobToDataUrl(property.coverImage!)
    const restored = dataUrlToBlob(dataUrl)

    expect(restored.type).toBe('image/jpeg')
    expect([...new Uint8Array(await restored.arrayBuffer())]).toEqual([1, 2, 3, 250])
  })
})

describe('Rental Tracker import/export', () => {
  it('preserves core fields and image data through JSON', async () => {
    const exported = await buildExportData([property])
    const parsed = parseImportText(JSON.stringify(exported))
    const [restored] = deserializeProperties(parsed)

    expect(parsed.version).toBe(1)
    expect(restored.address).toBe(property.address)
    expect(restored.weeklyRent).toBe(property.weeklyRent)
    expect(restored.rating).toBe(property.rating)
    expect(restored.contactStatus).toBe('contacted')
    expect(restored.viewed).toBe(true)
    expect(restored.applicationDate).toBe(property.applicationDate)
    expect(restored.coverImage?.type).toBe('image/jpeg')
    expect([...(new Uint8Array(await restored.coverImage!.arrayBuffer()))]).toEqual([1, 2, 3, 250])
  })

  it('rejects unsupported versions without producing records', () => {
    expect(() => parseImportText('{"version":2,"properties":[]}')).toThrow(
      'Unsupported backup version.',
    )
  })
})
