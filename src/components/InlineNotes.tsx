import { useEffect, useRef, useState } from 'react'

interface InlineNotesProps {
  notes: string
  onSave: (notes: string) => Promise<void>
}

export function InlineNotes({ notes, onSave }: InlineNotesProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(notes)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const savingRef = useRef(false)

  useEffect(() => setValue(notes), [notes])
  useEffect(() => {
    if (editing) {
      textareaRef.current?.focus()
      textareaRef.current?.setSelectionRange(value.length, value.length)
    }
  }, [editing, value.length])

  const save = async () => {
    if (savingRef.current) return
    savingRef.current = true
    setEditing(false)
    const trimmed = value.trim()
    setValue(trimmed)
    if (trimmed !== notes) await onSave(trimmed)
    savingRef.current = false
  }

  if (editing) {
    return (
      <textarea
        ref={textareaRef}
        className="inline-notes-input"
        value={value}
        aria-label="Property notes"
        placeholder="Add a note…"
        rows={3}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => void save()}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault()
            void save()
          }
          if (event.key === 'Escape') {
            setValue(notes)
            setEditing(false)
          }
        }}
      />
    )
  }

  return (
    <button type="button" className={`inline-notes ${notes ? '' : 'empty'}`} onClick={() => setEditing(true)}>
      {notes || 'Add a note…'}
    </button>
  )
}
