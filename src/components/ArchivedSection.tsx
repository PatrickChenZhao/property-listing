import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { Property, PropertyChanges } from '../types/property'
import { PropertyList } from './PropertyList'

interface ArchivedSectionProps {
  properties: Property[]
  selectedIds: Set<string>
  onSelect: (id: string, selected: boolean) => void
  onUpdate: (id: string, changes: PropertyChanges) => Promise<void>
  onEdit: (property: Property) => void
  onRestore: (property: Property) => void
  onDelete: (property: Property) => void
}

export function ArchivedSection(props: ArchivedSectionProps) {
  const [open, setOpen] = useState(false)
  if (!props.properties.length) return null

  return (
    <section className="archived-section">
      <button
        type="button"
        className="archived-toggle"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
      >
        <span>Archived Properties <span className="archive-count">{props.properties.length}</span></span>
        <ChevronDown size={18} className={open ? 'rotated' : ''} />
      </button>
      {open && (
        <PropertyList
          {...props}
          onArchive={() => undefined}
        />
      )}
    </section>
  )
}
