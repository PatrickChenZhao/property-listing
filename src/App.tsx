import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Heart, List, Plus, SearchX } from 'lucide-react'
import { ArchivedSection } from './components/ArchivedSection'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Header } from './components/Header'
import { ImportDialog } from './components/ImportDialog'
import { PropertyEditor } from './components/PropertyEditor'
import { PropertyList } from './components/PropertyList'
import { SelectionToolbar } from './components/SelectionToolbar'
import { useProperties } from './hooks/useProperties'
import { downloadExport, importProperties } from './services/importExport'
import { buildPropertySummary } from './services/summaryService'
import type {
  ImportMode,
  Property,
  PropertyChanges,
  PropertyDraft,
  RentalTrackerExport,
} from './types/property'

interface ToastState {
  id: number
  message: string
  kind: 'success' | 'error'
}

function App() {
  const {
    properties,
    loading,
    refresh,
    addProperty,
    replaceProperty,
    updateProperty,
    deleteProperty,
  } = useProperties()
  const [search, setSearch] = useState('')
  const [collection, setCollection] = useState<'all' | 'favourites'>('all')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | undefined>()
  const [importOpen, setImportOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [copied, setCopied] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, kind })
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const normalizedSearch = search.trim().toLowerCase()
  const favouriteCount = properties.reduce(
    (count, property) => count + (property.favourite ? 1 : 0),
    0,
  )
  const filtered = useMemo(() => {
    const collectionProperties =
      collection === 'favourites'
        ? properties.filter((property) => property.favourite)
        : properties
    return normalizedSearch
      ? collectionProperties.filter((property) =>
          property.address.toLowerCase().includes(normalizedSearch),
        )
      : collectionProperties
  }, [collection, normalizedSearch, properties])
  const activeProperties = filtered.filter((property) => !property.archived)
  const archivedProperties = filtered.filter((property) => property.archived)

  useEffect(() => {
    const ids = new Set(properties.map((property) => property.id))
    setSelectedIds((current) => new Set([...current].filter((id) => ids.has(id))))
  }, [properties])

  const openAdd = () => {
    setEditingProperty(undefined)
    setEditorOpen(true)
  }

  const openEdit = (property: Property) => {
    setEditingProperty(property)
    setEditorOpen(true)
  }

  const saveProperty = async (draft: PropertyDraft) => {
    if (editingProperty) await replaceProperty(editingProperty.id, draft)
    else await addProperty(draft)
  }

  const quickUpdate = async (id: string, changes: PropertyChanges) => {
    try {
      await updateProperty(id, changes)
      showToast('Saved')
    } catch {
      showToast('Change could not be saved.', 'error')
    }
  }

  const archiveProperty = async (property: Property) => {
    await quickUpdate(property.id, { archived: true })
    setSelectedIds((current) => {
      const next = new Set(current)
      next.delete(property.id)
      return next
    })
  }

  const restoreProperty = async (property: Property) => {
    await quickUpdate(property.id, { archived: false })
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProperty(deleteTarget.id)
      showToast('Property deleted')
      setDeleteTarget(null)
    } catch {
      showToast('Property could not be deleted.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const toggleSelection = (id: string, selected: boolean) => {
    setCopied(false)
    setSelectedIds((current) => {
      const next = new Set(current)
      if (selected) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const copySummary = async () => {
    const selected = properties.filter((property) => selectedIds.has(property.id))
    const summary = buildPropertySummary(selected)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = summary
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        textarea.remove()
      }
      setCopied(true)
      showToast('Copied')
    } catch {
      showToast('Summary could not be copied.', 'error')
    }
  }

  const exportData = async () => {
    try {
      await downloadExport(properties)
      showToast('Backup exported')
    } catch {
      showToast('Export failed.', 'error')
    }
  }

  const importData = async (data: RentalTrackerExport, mode: ImportMode) => {
    const count = await importProperties(data, mode)
    await refresh()
    setSelectedIds(new Set())
    showToast(`${count} ${count === 1 ? 'property' : 'properties'} imported`)
  }

  const listProps = {
    selectedIds,
    onSelect: toggleSelection,
    onUpdate: quickUpdate,
    onEdit: openEdit,
    onArchive: archiveProperty,
    onRestore: restoreProperty,
    onDelete: setDeleteTarget,
  }

  const noSearchResults = Boolean(normalizedSearch) && filtered.length === 0
  const noFavourites =
    collection === 'favourites' && !normalizedSearch && favouriteCount === 0

  return (
    <div className="app-shell">
      <Header
        search={search}
        onSearch={setSearch}
        onAdd={openAdd}
        onImport={() => setImportOpen(true)}
        onExport={() => void exportData()}
        hasProperties={properties.length > 0}
      />

      <main className="main-content">
        <nav className="collection-tabs" aria-label="Property collections">
          <button
            type="button"
            className={collection === 'all' ? 'active' : ''}
            aria-current={collection === 'all' ? 'page' : undefined}
            onClick={() => setCollection('all')}
          >
            <List size={16} /> All Properties
            <span>{properties.length}</span>
          </button>
          <button
            type="button"
            className={collection === 'favourites' ? 'active favourite-tab' : 'favourite-tab'}
            aria-current={collection === 'favourites' ? 'page' : undefined}
            onClick={() => setCollection('favourites')}
          >
            <Heart size={16} fill={collection === 'favourites' ? 'currentColor' : 'none'} />
            Special Favourites
            <span>{favouriteCount}</span>
          </button>
        </nav>

        {!loading && properties.length > 0 && !noSearchResults && !noFavourites && (
          <div className="list-heading">
            <span>{activeProperties.length} active {activeProperties.length === 1 ? 'property' : 'properties'}</span>
            <span>Rating ↓ · Rent ↑ · Newest added</span>
          </div>
        )}

        {loading ? (
          <div className="loading-state" aria-label="Loading properties">
            <span /><span /><span />
          </div>
        ) : properties.length === 0 ? (
          <section className="empty-state">
            <div className="empty-icon" aria-hidden="true">R</div>
            <h2>No properties yet</h2>
            <p>Add your first Trade Me rental property to start tracking.</p>
            <button type="button" className="button primary" onClick={openAdd}>
              <Plus size={17} /> Add Property
            </button>
          </section>
        ) : noSearchResults ? (
          <section className="empty-state search-empty">
            <SearchX size={28} aria-hidden="true" />
            <h2>No matching properties</h2>
            <p>No saved address matches “{search.trim()}”.</p>
            <button type="button" className="button secondary" onClick={() => setSearch('')}>Clear search</button>
          </section>
        ) : noFavourites ? (
          <section className="empty-state favourites-empty">
            <Heart size={30} aria-hidden="true" />
            <h2>No special favourites yet</h2>
            <p>Click the heart on a property to add it to this section.</p>
            <button type="button" className="button secondary" onClick={() => setCollection('all')}>
              View all properties
            </button>
          </section>
        ) : (
          <>
            {activeProperties.length ? (
              <PropertyList properties={activeProperties} {...listProps} />
            ) : (
              <section className="empty-state compact-empty">
                <h2>No active properties</h2>
                <p>Restore an archived property or add a new one.</p>
                <button type="button" className="button primary" onClick={openAdd}><Plus size={17} /> Add Property</button>
              </section>
            )}
            <ArchivedSection
              properties={archivedProperties}
              selectedIds={selectedIds}
              onSelect={toggleSelection}
              onUpdate={quickUpdate}
              onEdit={openEdit}
              onRestore={restoreProperty}
              onDelete={setDeleteTarget}
            />
          </>
        )}
      </main>

      <SelectionToolbar
        count={selectedIds.size}
        copied={copied}
        onCopy={() => void copySummary()}
        onClear={() => {
          setSelectedIds(new Set())
          setCopied(false)
        }}
      />

      {editorOpen && (
        <PropertyEditor
          key={editingProperty?.id ?? 'new'}
          property={editingProperty}
          onClose={() => setEditorOpen(false)}
          onSave={saveProperty}
          onOpenExisting={(property) => setEditingProperty(property)}
          onMessage={showToast}
        />
      )}

      {importOpen && <ImportDialog onClose={() => setImportOpen(false)} onImport={importData} />}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.address ?? 'property'}?`}
        description="This cannot be undone. The property and its cover image will be permanently deleted."
        confirmLabel="Delete"
        danger
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />

      {toast && (
        <div key={toast.id} className={`toast ${toast.kind}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
