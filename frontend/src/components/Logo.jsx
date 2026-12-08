import { Link } from 'react-router'

/**
 * Symbole du logo (SVG original) : une plume d'écriture crème avec une goutte d'encre orange,
 * sur un carré arrondi vert sapin. Même dessin que le favicon (public/favicon.svg).
 */
export function LogoMark({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      {/* Fond : carré arrondi vert sapin */}
      <rect width="32" height="32" rx="9" fill="#1F4D3C" />
      {/* Forme de la plume (deux courbes qui se rejoignent en pointe) */}
      <path d="M9.5 23.5C9 15 15 8 25.5 6C24.5 15.5 18 21.5 9.5 23.5Z" fill="#F6F2EA" />
      {/* Tige centrale de la plume */}
      <path d="M8 25L21.5 10.5" stroke="#1F4D3C" strokeWidth="1.3" strokeLinecap="round" />
      {/* Trois petites entailles : les « barbes » de la plume */}
      <path d="M17.6 15.6l3.2 .9M14.6 18.8l3 .8M20.4 12.4l2.4 .6" stroke="#1F4D3C" strokeWidth="1.1" strokeLinecap="round" />
      {/* Goutte d'encre orange au bout de la plume */}
      <circle cx="7.6" cy="25.4" r="2.1" fill="#E8955A" />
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
