import { Link } from 'react-router'
import Icon from './Icon'

/** Logo cliquable : ramène à l'accueil. Le nom utilise la police serif (font-display). */
export default function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-2 rounded-lg text-foreground">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-white">
        <Icon name="graduation-cap" className="size-5" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        {/* Nom de la plateforme : « Learning » en couleur principale */}
        E-<span className="text-primary">Learning</span>
      </span>
    </Link>
  )
}
