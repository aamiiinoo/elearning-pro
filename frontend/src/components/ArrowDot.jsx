import Icon from './Icon'

/**
 * Petite flèche dans un rond blanc, placée à droite d'un bouton pilule
 * (ex. <Link className="btn btn-primary btn-lg">Commencer <ArrowDot /></Link>).
 * Elle glisse légèrement vers la droite au survol (classe .arrow-dot dans index.css).
 */
export default function ArrowDot({ className = '' }) {
  return (
    <span className={`arrow-dot ${className}`}>
      <Icon name="arrow-right" className="size-4" />
    </span>
  )
}
