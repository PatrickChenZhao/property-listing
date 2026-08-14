import { Download, Plus, Search, Upload } from 'lucide-react'

interface HeaderProps {
  search: string
  onSearch: (value: string) => void
  onAdd: () => void
  onImport: () => void
  onExport: () => void
  hasProperties: boolean
}

export function Header({ search, onSearch, onAdd, onImport, onExport, hasProperties }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand-block">
        <div className="brand-mark" aria-hidden="true">R</div>
        <div>
          <h1>Rental Tracker</h1>
          <p>Your local rental shortlist</p>
        </div>
      </div>
      <div className="header-controls">
        <label className="search-box">
          <Search size={17} aria-hidden="true" />
          <span className="visually-hidden">Search properties</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search properties..."
          />
        </label>
        <div className="header-actions">
          <button type="button" className="button quiet" onClick={onImport}>
            <Upload size={16} /> Import
          </button>
          <button type="button" className="button quiet" onClick={onExport} disabled={!hasProperties}>
            <Download size={16} /> Export
          </button>
          <button type="button" className="button primary" onClick={onAdd}>
            <Plus size={17} /> Add Property
          </button>
        </div>
      </div>
    </header>
  )
}
