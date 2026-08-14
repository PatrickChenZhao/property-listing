import { Check, Copy, X } from 'lucide-react'

interface SelectionToolbarProps {
  count: number
  copied: boolean
  onCopy: () => void
  onClear: () => void
}

export function SelectionToolbar({ count, copied, onCopy, onClear }: SelectionToolbarProps) {
  if (!count) return null
  return (
    <div className="selection-toolbar" role="region" aria-label="Selected properties">
      <strong>{count} selected</strong>
      <span className="toolbar-divider" />
      <button type="button" onClick={onCopy}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? 'Copied' : 'Copy Summary'}
      </button>
      <button type="button" onClick={onClear}><X size={16} /> Clear Selection</button>
    </div>
  )
}
