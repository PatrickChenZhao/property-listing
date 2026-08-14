import type { Property, PropertyChanges } from '../types/property'
import { PropertyCard } from './PropertyCard'

interface PropertyListProps {
  properties: Property[]
  selectedIds: Set<string>
  onSelect: (id: string, selected: boolean) => void
  onUpdate: (id: string, changes: PropertyChanges) => Promise<void>
  onEdit: (property: Property) => void
  onArchive: (property: Property) => void
  onRestore: (property: Property) => void
  onDelete: (property: Property) => void
}

export function PropertyList({
  properties,
  selectedIds,
  onSelect,
  onUpdate,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
}: PropertyListProps) {
  return (
    <div className="property-list">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          selected={selectedIds.has(property.id)}
          onSelect={(selected) => onSelect(property.id, selected)}
          onUpdate={(changes) => onUpdate(property.id, changes)}
          onEdit={() => onEdit(property)}
          onArchive={() => onArchive(property)}
          onRestore={() => onRestore(property)}
          onDelete={() => onDelete(property)}
        />
      ))}
    </div>
  )
}
