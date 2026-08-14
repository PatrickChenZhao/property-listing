import { db } from '../db/database'
import type {
  ExportedProperty,
  ImportMode,
  Property,
  RentalTrackerExport,
} from '../types/property'
import { isValidTradeMeUrl, normalizeTradeMeUrl } from '../utils/tradeMeUrl'

export async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  const chunkSize = 0x8000
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
  }
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(binary)}`
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]+)?;base64,(.+)$/.exec(dataUrl)
  if (!match) throw new Error('Invalid image data.')
  const binary = atob(match[2])
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return new Blob([bytes], { type: match[1] || 'application/octet-stream' })
}

export async function buildExportData(properties: Property[]): Promise<RentalTrackerExport> {
  const exportedProperties: ExportedProperty[] = await Promise.all(
    properties.map(async ({ normalizedTradeMeUrl: _normalized, coverImage, ...property }) => ({
      ...property,
      coverImage: coverImage ? await blobToDataUrl(coverImage) : null,
    })),
  )
  return { version: 1, exportedAt: new Date().toISOString(), properties: exportedProperties }
}

function isValidExportedProperty(value: unknown): value is ExportedProperty {
  if (!value || typeof value !== 'object') return false
  const property = value as Record<string, unknown>
  return (
    typeof property.id === 'string' &&
    typeof property.address === 'string' &&
    property.address.trim().length > 0 &&
    typeof property.tradeMeUrl === 'string' &&
    (typeof property.weeklyRent === 'number' || property.weeklyRent === null) &&
    typeof property.viewed === 'boolean' &&
    typeof property.parking === 'boolean' &&
    typeof property.furnished === 'boolean' &&
    typeof property.rating === 'number' &&
    Number.isInteger(property.rating) &&
    property.rating >= 0 &&
    property.rating <= 5 &&
    typeof property.favourite === 'boolean' &&
    (property.contactStatus === undefined ||
      property.contactStatus === 'not_contacted' ||
      property.contactStatus === 'contacted' ||
      property.contactStatus === 'no_reply') &&
    (typeof property.viewingDate === 'string' || property.viewingDate === null) &&
    (typeof property.applicationDate === 'string' || property.applicationDate === null) &&
    typeof property.notes === 'string' &&
    (typeof property.coverImage === 'string' || property.coverImage === null) &&
    typeof property.archived === 'boolean' &&
    typeof property.createdAt === 'string' &&
    typeof property.updatedAt === 'string'
  )
}

export function parseImportText(text: string): RentalTrackerExport {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Invalid JSON file.')
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid import file.')
  const exportData = parsed as Partial<RentalTrackerExport>
  if (exportData.version !== 1) throw new Error('Unsupported backup version.')
  if (!Array.isArray(exportData.properties)) throw new Error('Invalid property data.')
  if (!exportData.properties.every(isValidExportedProperty)) {
    throw new Error('One or more properties are invalid.')
  }
  return exportData as RentalTrackerExport
}

export function deserializeProperties(exportData: RentalTrackerExport): Property[] {
  const now = new Date().toISOString()
  const byUrl = new Map<string, Property>()
  const usedIds = new Set<string>()
  for (const exported of exportData.properties) {
    if (!isValidTradeMeUrl(exported.tradeMeUrl)) {
      throw new Error('A property has an invalid Trade Me URL.')
    }
    const normalizedTradeMeUrl = normalizeTradeMeUrl(exported.tradeMeUrl)
    if (!normalizedTradeMeUrl) throw new Error('A property has an invalid Trade Me URL.')
    const { coverImage, ...rest } = exported
    let id = rest.id || crypto.randomUUID()
    if (usedIds.has(id)) id = crypto.randomUUID()
    usedIds.add(id)
    byUrl.set(normalizedTradeMeUrl, {
      ...rest,
      id,
      rating: Math.round(rest.rating),
      contactStatus: exported.contactStatus ?? 'not_contacted',
      normalizedTradeMeUrl,
      coverImage: coverImage ? dataUrlToBlob(coverImage) : undefined,
      createdAt: rest.createdAt || now,
      updatedAt: rest.updatedAt || now,
    })
  }
  return [...byUrl.values()]
}

export async function importProperties(
  exportData: RentalTrackerExport,
  mode: ImportMode,
): Promise<number> {
  const incoming = deserializeProperties(exportData)
  await db.transaction('rw', db.properties, async () => {
    if (mode === 'replace') {
      await db.properties.clear()
      await db.properties.bulkPut(incoming)
      return
    }

    const current = await db.properties.toArray()
    const currentByUrl = new Map(current.map((property) => [property.normalizedTradeMeUrl, property]))
    const usedIds = new Set(current.map((property) => property.id))
    const merged = incoming.map((property) => {
      const existing = currentByUrl.get(property.normalizedTradeMeUrl)
      if (!existing) {
        const id = usedIds.has(property.id) ? crypto.randomUUID() : property.id
        usedIds.add(id)
        return { ...property, id }
      }
      return {
        ...property,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      }
    })
    await db.properties.bulkPut(merged)
  })
  return incoming.length
}

export async function downloadExport(properties: Property[]): Promise<void> {
  const exportData = await buildExportData(properties)
  const blob = new Blob([JSON.stringify(exportData, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `rental-tracker-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
