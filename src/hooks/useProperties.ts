import { useCallback, useEffect, useState } from 'react'
import { db } from '../db/database'
import type { Property, PropertyChanges, PropertyDraft } from '../types/property'
import { sortProperties } from '../utils/propertySort'
import { normalizeTradeMeUrl } from '../utils/tradeMeUrl'

export class DuplicatePropertyError extends Error {
  existing: Property

  constructor(existing: Property) {
    super('This property already exists.')
    this.existing = existing
  }
}

export function useProperties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const records = await db.properties.toArray()
    setProperties(sortProperties(records))
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const addProperty = useCallback(
    async (draft: PropertyDraft) => {
      const normalizedTradeMeUrl = normalizeTradeMeUrl(draft.tradeMeUrl)
      const existing = await db.properties
        .where('normalizedTradeMeUrl')
        .equals(normalizedTradeMeUrl)
        .first()
      if (existing) throw new DuplicatePropertyError(existing)
      const now = new Date().toISOString()
      await db.properties.add({
        ...draft,
        address: draft.address.trim(),
        tradeMeUrl: draft.tradeMeUrl.trim(),
        id: crypto.randomUUID(),
        normalizedTradeMeUrl,
        createdAt: now,
        updatedAt: now,
      })
      await refresh()
    },
    [refresh],
  )

  const replaceProperty = useCallback(
    async (id: string, draft: PropertyDraft) => {
      const normalizedTradeMeUrl = normalizeTradeMeUrl(draft.tradeMeUrl)
      const existing = await db.properties
        .where('normalizedTradeMeUrl')
        .equals(normalizedTradeMeUrl)
        .first()
      if (existing && existing.id !== id) throw new DuplicatePropertyError(existing)
      await db.properties.update(id, {
        ...draft,
        address: draft.address.trim(),
        tradeMeUrl: draft.tradeMeUrl.trim(),
        normalizedTradeMeUrl,
        updatedAt: new Date().toISOString(),
      })
      await refresh()
    },
    [refresh],
  )

  const updateProperty = useCallback(
    async (id: string, changes: PropertyChanges) => {
      await db.properties.update(id, {
        ...changes,
        updatedAt: new Date().toISOString(),
      })
      await refresh()
    },
    [refresh],
  )

  const deleteProperty = useCallback(
    async (id: string) => {
      await db.properties.delete(id)
      await refresh()
    },
    [refresh],
  )

  return {
    properties,
    loading,
    refresh,
    addProperty,
    replaceProperty,
    updateProperty,
    deleteProperty,
  }
}
