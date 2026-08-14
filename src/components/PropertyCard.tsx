import { useEffect, useMemo } from 'react'
import {
  Archive,
  Armchair,
  CarFront,
  Check,
  CircleCheckBig,
  Clock3,
  ExternalLink,
  EyeOff,
  Heart,
  Pencil,
  PhoneOff,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import type { Property, PropertyChanges } from '../types/property'
import { formatDate, formatViewingDate } from '../utils/dateFormat'
import { getGoogleMapsUrl } from '../utils/googleMaps'
import { InlineNotes } from './InlineNotes'
import { RatingStars } from './RatingStars'

const contactStatusDetails = {
  not_contacted: { label: '未联系', icon: PhoneOff },
  contacted: { label: '已联系未回复', icon: Clock3 },
  no_reply: { label: '已完成', icon: CircleCheckBig },
} as const

const nextContactStatus = {
  not_contacted: 'contacted',
  contacted: 'no_reply',
  no_reply: 'not_contacted',
} as const

interface PropertyCardProps {
  property: Property
  selected: boolean
  onSelect: (selected: boolean) => void
  onUpdate: (changes: PropertyChanges) => Promise<void>
  onEdit: () => void
  onArchive: () => void
  onRestore: () => void
  onDelete: () => void
}

export function PropertyCard({
  property,
  selected,
  onSelect,
  onUpdate,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
}: PropertyCardProps) {
  const contactStatus = property.contactStatus ?? 'not_contacted'
  const contactDetails = contactStatusDetails[contactStatus]
  const ContactIcon = contactDetails.icon
  const imageUrl = useMemo(
    () => (property.coverImage ? URL.createObjectURL(property.coverImage) : ''),
    [property.coverImage],
  )

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
  }, [imageUrl])

  return (
    <article
      className={`property-card ${property.viewed ? 'is-viewed' : 'is-not-viewed'} ${selected ? 'selected' : ''}`}
      id={`property-${property.id}`}
    >
      <label className="select-property" title={`Select ${property.address}`}>
        <input
          type="checkbox"
          checked={selected}
          onChange={(event) => onSelect(event.target.checked)}
          aria-label={`Select ${property.address}`}
        />
      </label>

      <div className="property-content">
        <h3>{property.address}</h3>
        <div className="status-row">
          <button
            type="button"
            className={`viewed-toggle ${property.viewed ? 'viewed' : 'not-viewed'}`}
            onClick={() => void onUpdate({ viewed: !property.viewed })}
            aria-label={`Mark as ${property.viewed ? 'not viewed' : 'viewed'}`}
          >
            {property.viewed ? <Check size={16} strokeWidth={2.8} /> : <EyeOff size={16} strokeWidth={2.2} />}
            {property.viewed ? 'Viewed' : 'Not Viewed'}
          </button>
          {property.weeklyRent !== null && <strong className="weekly-rent">${property.weeklyRent}/w</strong>}
          <div className="feature-list">
            {property.parking && (
              <span className="feature-badge" title="Parking included">
                <CarFront size={18} strokeWidth={2.2} aria-hidden="true" />
                Parking
              </span>
            )}
            {property.furnished && (
              <span className="feature-badge furnished" title="Furnished">
                <Armchair size={18} strokeWidth={2.2} aria-hidden="true" />
                Furnished
              </span>
            )}
          </div>
        </div>

        {(property.applicationDate || property.viewingDate) && (
          <div className="property-dates">
            {property.applicationDate && <span>Applied: {formatDate(property.applicationDate)}</span>}
            {property.viewingDate && <span>Viewing: {formatViewingDate(property.viewingDate)}</span>}
          </div>
        )}

        <div className="notes-region">
          <InlineNotes notes={property.notes} onSave={(notes) => onUpdate({ notes })} />
        </div>

        <div className="property-footer">
          <div className="external-links">
            <a href={getGoogleMapsUrl(property.address)} target="_blank" rel="noopener noreferrer">
              Google Maps <ExternalLink size={13} />
            </a>
            <a href={property.tradeMeUrl} target="_blank" rel="noopener noreferrer">
              Trade Me <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>

      <div className="property-side">
        <div className="property-preferences">
          <button
            type="button"
            className={`favourite-button ${property.favourite ? 'active' : ''}`}
            onClick={() => void onUpdate({ favourite: !property.favourite })}
            aria-label={property.favourite ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Heart size={23} fill={property.favourite ? 'currentColor' : 'none'} />
          </button>
          <RatingStars value={property.rating} onChange={(rating) => void onUpdate({ rating })} compact />
          <button
            type="button"
            className={`contact-status-button ${contactStatus.replace('_', '-')}`}
            onClick={() => void onUpdate({ contactStatus: nextContactStatus[contactStatus] })}
            aria-label={`Contact status: ${contactDetails.label}. Click to change.`}
            title="Click to change contact status"
          >
            <ContactIcon size={14} aria-hidden="true" />
            {contactDetails.label}
          </button>
        </div>

        <div className="card-actions">
          <button type="button" onClick={onEdit}><Pencil size={14} /> Edit</button>
          {property.archived ? (
            <button type="button" onClick={onRestore}><RotateCcw size={14} /> Restore</button>
          ) : (
            <button type="button" onClick={onArchive}><Archive size={14} /> Archive</button>
          )}
          <button type="button" className="delete-action" onClick={onDelete}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      <div className={`property-image ${imageUrl ? '' : 'placeholder'}`}>
        {imageUrl ? (
          <img src={imageUrl} alt={`Cover for ${property.address}`} />
        ) : (
          <span aria-hidden="true">{property.address.trim().charAt(0).toUpperCase()}</span>
        )}
      </div>
    </article>
  )
}
