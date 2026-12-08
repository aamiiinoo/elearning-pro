import { Link } from 'react-router'

/**
 * Symbole du logo (SVG original) : un livre ouvert crème devant un soleil levant orange,
 * sur un carré arrondi vert sapin. Même dessin que le favicon (public/favicon.svg).
 */
export function LogoMark({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1F4D3C" />
      <circle cx="16" cy="12.5" r="5" fill="#E8955A" />
      <path d="M5 15.5c4-1.6 8-1.1 11 1.6V25c-3-2.3-7-2.8-11-1.5z" fill="#F6F2EA" />
      <path d="M27 15.5c-4-1.6-8-1.1-11 1.6V25c3-2.3 7-2.8 11-1.5z" fill="#F6F2EA" />
      <path d="M16 17.1V25" stroke="#1F4D3C" strokeWidth="1" />
    </svg>
  )
}

/**
 * Logo cliquable : ramène à l'accueil.
 * tone="light" : version claire pour les fonds verts (footer).
 */
export default function Logo({ onClick, tone = 'dark' }) {
  const light = tone === 'light'
  return (
    <Link
      to="/"
      onClick={onClick}
      className={`flex items-center gap-2.5 rounded-lg ${light ? 'text-background' : 'text-foreground'}`}
    >
      <LogoMark className={`size-9 ${light ? 'rounded-[10px] ring-1 ring-white/20' : ''}`} />
      <span className="font-display text-[1.4rem] leading-none font-medium tracking-tight">
        {/* Nom de la plateforme : « Learning » en italique orange */}
        E-<span className={`italic ${light ? 'text-accent-light' : 'text-accent'}`}>Learning</span>
      </span>
    </Link>
  )
}
