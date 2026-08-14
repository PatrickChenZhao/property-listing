import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ExternalLink, Heart, X } from 'lucide-react'
import { DuplicatePropertyError } from '../hooks/useProperties'
import type { Property, PropertyDraft } from '../types/property'
import {
  combineViewingDate,
  isoToDateInput,
  isoToTimeInput,
} from '../utils/dateFormat'
import { isValidTradeMeUrl } from '../utils/tradeMeUrl'
import { ImageInput } from './ImageInput'
import { RatingStars } from './RatingStars'

interface PropertyEditorProps {
  property?: Property
  onClose: () => void
  onSave: (draft: PropertyDraft) => Promise<void>
  onOpenExisting: (property: Property) => void
  onMessage: (message: string, kind?: 'success' | 'error') => void
}

export function PropertyEditor({
  property,
  onClose,
  onSave,
  onOpenExisting,
  onMessage,
}: PropertyEditorProps) {
  const addressRef = useRef<HTMLInputElement>(null)
  const [address, setAddress] = useState(property?.address ?? '')
  const [tradeMeUrl, setTradeMeUrl] = useState(property?.tradeMeUrl ?? '')
  const [weeklyRent, setWeeklyRent] = useState(property?.weeklyRent?.toString() ?? '')
  const [viewed, setViewed] = useState(property?.viewed ?? false)
  const [parking, setParking] = useState(property?.parking ?? false)
  const [furnished, setFurnished] = useState(property?.furnished ?? false)
  const [rating, setRating] = useState(property?.rating ?? 0)
  const [favourite, setFavourite] = useState(property?.favourite ?? false)
  const [viewingDate, setViewingDate] = useState(isoToDateInput(property?.viewingDate ?? null))
  const [viewingTime, setViewingTime] = useState(isoToTimeInput(property?.viewingDate ?? null))
  const [applicationDate, setApplicationDate] = useState(
    isoToDateInput(property?.applicationDate ?? null),
  )
  const [notes, setNotes] = useState(property?.notes ?? '')
  const [coverImage, setCoverImage] = useState<Blob | undefined>(property?.coverImage)
  const [error, setError] = useState('')
  const [duplicate, setDuplicate] = useState<Property | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    addressRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, saving])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setDuplicate(null)
    if (!address.trim()) {
      setError('Address is required.')
      addressRef.current?.focus()
      return
    }
    if (!isValidTradeMeUrl(tradeMeUrl)) {
      setError('Enter a valid Trade Me property listing URL.')
      return
    }
    const rent = weeklyRent.trim() ? Number(weeklyRent) : null
    if (rent !== null && (!Number.isFinite(rent) || rent < 0)) {
      setError('Weekly rent must be a valid positive number.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        address: address.trim(),
        tradeMeUrl: tradeMeUrl.trim(),
        weeklyRent: rent,
        viewed,
        parking,
        furnished,
        rating,
        favourite,
        contactStatus: property?.contactStatus ?? 'not_contacted',
        viewingDate: combineViewingDate(viewingDate, viewingTime),
        applicationDate: applicationDate || null,
        notes: notes.trim(),
        coverImage,
        archived: property?.archived ?? false,
      })
      onMessage('Saved')
      onClose()
    } catch (saveError) {
      if (saveError instanceof DuplicatePropertyError) {
        setDuplicate(saveError.existing)
        setError('This property already exists.')
      } else {
        setError(saveError instanceof Error ? saveError.message : 'Property could not be saved.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dialog-backdrop editor-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="property-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="editor-header">
          <div>
            <span className="eyebrow">{property ? 'Property details' : 'New property'}</span>
            <h2 id="editor-title">{property ? 'Edit property' : 'Add property'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close editor">
            <X size={20} />
          </button>
        </header>

        <form onSubmit={submit} className="editor-form">
          <div className="form-section">
            <div className="field">
              <label htmlFor="property-address">Address <span aria-hidden="true">*</span></label>
              <input
                ref={addressRef}
                id="property-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="53 Cook Street"
                autoComplete="street-address"
              />
            </div>
            <div className="field">
              <label htmlFor="trademe-url">Trade Me URL <span aria-hidden="true">*</span></label>
              <input
                id="trademe-url"
                type="url"
                value={tradeMeUrl}
                onChange={(event) => setTradeMeUrl(event.target.value)}
                placeholder="https://www.trademe.co.nz/a/property/..."
                inputMode="url"
              />
              <span className="field-hint">Paste the URL for the specific listing.</span>
            </div>
            <div className="field compact-field">
              <label htmlFor="weekly-rent">Weekly rent</label>
              <div className="money-input">
                <span>$</span>
                <input
                  id="weekly-rent"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  value={weeklyRent}
                  onChange={(event) => setWeeklyRent(event.target.value)}
                  placeholder="540"
                />
                <span>/w</span>
              </div>
            </div>
          </div>

          <div className="form-section split-section">
            <div className="field">
              <span className="field-label">Viewing status</span>
              <div className="segmented-control" aria-label="Viewing status">
                <button type="button" className={!viewed ? 'active' : ''} onClick={() => setViewed(false)}>
                  Not Viewed
                </button>
                <button type="button" className={viewed ? 'active' : ''} onClick={() => setViewed(true)}>
                  Viewed
                </button>
              </div>
            </div>
            <div className="field">
              <span className="field-label">Rating</span>
              <RatingStars value={rating} onChange={setRating} />
            </div>
          </div>

          <div className="form-section check-grid">
            <label className="check-tile">
              <input type="checkbox" checked={parking} onChange={(event) => setParking(event.target.checked)} />
              <span className="feature-emoji" aria-hidden="true">🚗</span>
              <span>Parking</span>
            </label>
            <label className="check-tile">
              <input type="checkbox" checked={furnished} onChange={(event) => setFurnished(event.target.checked)} />
              <span className="feature-emoji" aria-hidden="true">🏠</span>
              <span>Furnished</span>
            </label>
            <label className="check-tile favourite-tile">
              <input
                type="checkbox"
                checked={favourite}
                onChange={(event) => setFavourite(event.target.checked)}
              />
              <Heart size={18} fill={favourite ? 'currentColor' : 'none'} />
              <span>Favourite</span>
            </label>
          </div>

          <div className="form-section date-grid">
            <div className="field">
              <label htmlFor="viewing-date">Viewing date</label>
              <input
                id="viewing-date"
                type="date"
                value={viewingDate}
                onChange={(event) => setViewingDate(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="viewing-time">Viewing time <span className="optional">Optional</span></label>
              <input
                id="viewing-time"
                type="time"
                value={viewingTime}
                disabled={!viewingDate}
                onChange={(event) => setViewingTime(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="application-date">Application date</label>
              <input
                id="application-date"
                type="date"
                value={applicationDate}
                onChange={(event) => setApplicationDate(event.target.value)}
              />
            </div>
          </div>

          <div className="form-section">
            <ImageInput value={coverImage} onChange={setCoverImage} onError={(message) => onMessage(message, 'error')} />
          </div>

          <div className="form-section field">
            <label htmlFor="property-notes">Notes</label>
            <textarea
              id="property-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Location, condition, questions to ask…"
              rows={4}
            />
          </div>

          {error && (
            <div className="form-error" role="alert">
              <strong>{error}</strong>
              {duplicate && (
                <div className="duplicate-property">
                  <span>{duplicate.address}</span>
                  <span>
                    {duplicate.weeklyRent !== null ? `$${duplicate.weeklyRent}/w` : 'Rent not set'} ·{' '}
                    {'★'.repeat(duplicate.rating)}{'☆'.repeat(5 - duplicate.rating)}
                  </span>
                  <button type="button" onClick={() => onOpenExisting(duplicate)}>
                    Open existing property <ExternalLink size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          <footer className="editor-footer">
            <button className="button secondary" type="button" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button className="button primary" type="submit" disabled={saving}>
              {saving ? 'Saving…' : property ? 'Save changes' : 'Add property'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}
