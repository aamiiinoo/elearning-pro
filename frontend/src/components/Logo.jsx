import { Link } from 'react-router'
import Icon from './Icon'

/** Logo cliquable : ramène à l'accueil. */
export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2 rounded-lg font-bold text-foreground">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
        <Icon name="graduation-cap" className="size-5" />
      </span>
      <span className="text-lg tracking-tight">
        E-Learning <span className="text-primary">Pro</span>
      </span>
    </Link>
  )
}
