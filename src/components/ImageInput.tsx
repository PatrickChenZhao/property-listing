import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { processImage } from '../services/imageService'

interface ImageInputProps {
  value?: Blob
  onChange: (image?: Blob) => void
  onError: (message: string) => void
}

export function ImageInput({ value, onChange, onError }: ImageInputProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const previewUrl = useMemo(() => (value ? URL.createObjectURL(value) : ''), [value])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const handleBlob = async (blob: Blob) => {
    setProcessing(true)
    try {
      onChange(await processImage(blob))
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Image could not be processed.')
    } finally {
      setProcessing(false)
    }
  }

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const image = [...(event.clipboardData?.items ?? [])]
        .find((item) => item.type.startsWith('image/'))
        ?.getAsFile()
      if (image) {
        event.preventDefault()
        void handleBlob(image)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  })

  return (
    <div className="image-input-wrap">
      <label className="field-label" htmlFor={id}>Cover image</label>
      <div
        className={`image-input ${dragging ? 'dragging' : ''} ${value ? 'has-image' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files[0]
          if (file) void handleBlob(file)
        }}
      >
        {value ? (
          <img src={previewUrl} alt="Cover image preview" />
        ) : (
          <div className="image-empty">
            <ImagePlus size={24} />
            <strong>{processing ? 'Processing image…' : 'Drop or paste an image'}</strong>
            <span>Images are resized to 1200px</span>
          </div>
        )}
        <div className="image-actions">
          <button type="button" className="button secondary small" onClick={() => inputRef.current?.click()}>
            <Upload size={15} /> {value ? 'Replace' : 'Upload'}
          </button>
          {value && (
            <button type="button" className="button ghost small" onClick={() => onChange(undefined)}>
              <Trash2 size={15} /> Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        id={id}
        className="visually-hidden"
        type="file"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void handleBlob(file)
          event.target.value = ''
        }}
      />
    </div>
  )
}
