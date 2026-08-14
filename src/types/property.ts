export type ContactStatus = 'not_contacted' | 'contacted' | 'no_reply'

export interface Property {
  id: string
  address: string
  tradeMeUrl: string
  normalizedTradeMeUrl: string
  weeklyRent: number | null
  viewed: boolean
  parking: boolean
  furnished: boolean
  rating: number
  favourite: boolean
  contactStatus: ContactStatus
  viewingDate: string | null
  applicationDate: string | null
  notes: string
  coverImage?: Blob
  archived: boolean
  createdAt: string
  updatedAt: string
}

export type PropertyDraft = Omit<
  Property,
  'id' | 'normalizedTradeMeUrl' | 'createdAt' | 'updatedAt'
>

export type PropertyChanges = Partial<
  Omit<Property, 'id' | 'createdAt' | 'normalizedTradeMeUrl'>
>

export interface ExportedProperty
  extends Omit<Property, 'coverImage' | 'normalizedTradeMeUrl' | 'contactStatus'> {
  coverImage: string | null
  contactStatus?: ContactStatus
}

export interface RentalTrackerExport {
  version: 1
  exportedAt: string
  properties: ExportedProperty[]
}

export type ImportMode = 'merge' | 'replace'
