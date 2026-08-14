import { useEffect, useRef, useState } from 'react'
import { FileJson, Upload, X } from 'lucide-react'
import { parseImportText } from '../services/importExport'
import type { ImportMode, RentalTrackerExport } from '../types/property'
import { ConfirmDialog } from './ConfirmDialog'

interface ImportDialogProps {
  onClose: () => void
  onImport: (data: RentalTrackerExport, mode: ImportMode) => Promise<void>
}

export function ImportDialog({ onClose, onImport }: ImportDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [data, setData] = useState<RentalTrackerExport | null>(null)
  const [fileName, setFileName] = useState('')
  const [mode, setMode] = useState<ImportMode>('merge')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmReplace, setConfirmReplace] = useState(false)

  useEffect(() => {
    fileRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy && !confirmReplace) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [busy, confirmReplace, onClose])

  const readFile = async (file: File) => {
    setError('')
    setData(null)
    if (file.size > 50 * 1024 * 1024) {
      setError('This backup is too large to import.')
      return
    }
    try {
      const parsed = parseImportText(await file.text())
      setData(parsed)
      setFileName(file.name)
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : 'Invalid import file.')
    }
  }

  const runImport = async () => {
    if (!data) return
    setBusy(true)
    setError('')
    try {
      await onImport(data, mode)
      onClose()
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Import failed.')
    } finally {
      setBusy(false)
      setConfirmReplace(false)
    }
  }

  return (
    <>
      <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
        <section
          className="import-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-title"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <header className="editor-header">
            <div>
              <span className="eyebrow">Restore a backup</span>
              <h2 id="import-title">Import properties</h2>
            </div>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close import dialog">
              <X size={20} />
            </button>
          </header>

          <div className="import-content">
            <button type="button" className="file-picker" onClick={() => fileRef.current?.click()}>
              {data ? <FileJson size={28} /> : <Upload size={28} />}
              <strong>{data ? fileName : 'Choose Rental Tracker JSON'}</strong>
              <span>{data ? `${data.properties.length} properties ready to import` : 'Select a file exported by Rental Tracker'}</span>
            </button>
            <input
              ref={fileRef}
              className="visually-hidden"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void readFile(file)
                event.target.value = ''
              }}
            />

            <fieldset className="import-options">
              <legend>How should this backup be imported?</legend>
              <label className={mode === 'merge' ? 'selected' : ''}>
                <input type="radio" name="import-mode" checked={mode === 'merge'} onChange={() => setMode('merge')} />
                <span><strong>Merge</strong><small>Update matches and add new properties. Current unmatched properties stay.</small></span>
              </label>
              <label className={mode === 'replace' ? 'selected' : ''}>
                <input type="radio" name="import-mode" checked={mode === 'replace'} onChange={() => setMode('replace')} />
                <span><strong>Replace existing data</strong><small>Remove all current Rental Tracker data first.</small></span>
              </label>
            </fieldset>

            {error && <div className="form-error" role="alert"><strong>{error}</strong></div>}
          </div>

          <footer className="editor-footer">
            <button type="button" className="button secondary" onClick={onClose} disabled={busy}>Cancel</button>
            <button
              type="button"
              className="button primary"
              disabled={!data || busy}
              onClick={() => (mode === 'replace' ? setConfirmReplace(true) : void runImport())}
            >
              {busy ? 'Importing…' : 'Import'}
            </button>
          </footer>
        </section>
      </div>

      <ConfirmDialog
        open={confirmReplace}
        title="Replace all Rental Tracker data?"
        description="This will replace all current Rental Tracker data. This cannot be undone unless you have another export."
        confirmLabel="Replace and import"
        danger
        busy={busy}
        onCancel={() => setConfirmReplace(false)}
        onConfirm={() => void runImport()}
      />
    </>
  )
}
