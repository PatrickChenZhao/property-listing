interface RatingStarsProps {
  value: number
  onChange: (rating: number) => void
  disabled?: boolean
  compact?: boolean
}

export function RatingStars({ value, onChange, disabled = false, compact = false }: RatingStarsProps) {
  const setValue = (next: number) => onChange(next === value ? 0 : next)

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault()
      onChange(Math.min(5, value + 1))
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault()
      onChange(Math.max(0, value - 1))
    }
    if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      event.preventDefault()
      onChange(0)
    }
  }

  return (
    <div
      className={`rating-stars ${compact ? 'compact' : ''}`}
      role="radiogroup"
      aria-label={`Rating: ${value ? `${value} out of 5` : 'not rated'}`}
      onKeyDown={onKeyDown}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? 'star active' : 'star'}
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star === 1 ? '' : 's'}${value === star ? ', click again to clear' : ''}`}
          disabled={disabled}
          onClick={() => setValue(star)}
        >
          {star <= value ? '★' : '☆'}
        </button>
      ))}
    </div>
  )
}
