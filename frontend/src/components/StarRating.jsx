import { useState } from 'react'
import { formatRating } from '../utils/format'
import Icon from './Icon'

/** Affiche une note sur 5 avec des étoiles (lecture seule). */
export function Stars({ rating, className = 'size-4' }) {
  const rounded = Math.round(rating ?? 0)
  return (
    <span className="flex items-center text-accent" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          className={`${className} ${star <= rounded ? '' : 'text-slate-300'}`}
          fill="currentColor"
          strokeWidth="1"
        />
      ))}
    </span>
  )
}

/** Note moyenne compacte : ★ 4,3 (12 avis) — ou « Pas encore d'avis ». */
export function RatingSummary({ rating, count }) {
  if (rating === null || rating === undefined) {
    return <span className="text-sm text-muted">Pas encore d’avis</span>
  }
  return (
    <span className="flex items-center gap-1.5 text-sm">
      <Stars rating={rating} />
      <span className="font-semibold">{formatRating(rating)}</span>
      {count !== undefined && <span className="text-muted">({count} avis)</span>}
      <span className="sr-only">Note moyenne : {formatRating(rating)} sur 5</span>
    </span>
  )
}

/** Choix d'une note de 1 à 5 (formulaire d'avis). Boutons radio accessibles au clavier. */
export function RatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0) // étoile survolée par la souris
  const labels = ['', 'Décevant', 'Moyen', 'Bien', 'Très bien', 'Excellent']
  const shown = hover || value

  return (
    <fieldset>
      <legend className="label">Votre note</legend>
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <label key={star} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(star)}>
              <input
                type="radio"
                name="rating"
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
                className="peer sr-only"
              />
              <Icon
                name="star"
                fill="currentColor"
                strokeWidth="1"
                className={`size-8 rounded transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-primary ${
                  star <= shown ? 'text-accent' : 'text-slate-300'
                }`}
              />
              <span className="sr-only">
                {star} sur 5 ({labels[star]})
              </span>
            </label>
          ))}
        </div>
        {shown > 0 && <span className="text-sm font-medium text-muted">{labels[shown]}</span>}
      </div>
    </fieldset>
  )
}
