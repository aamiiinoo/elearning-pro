import { useId } from 'react'
import { Link } from 'react-router'

/**
 * Symbole du logo (SVG original) : une plume d'écriture avec une goutte d'encre, SANS fond
 * (transparent, comme un PNG).
 * - tone="dark"  : plume vert sapin + encre orange, pour les fonds clairs (navbar, barre latérale)
 * - tone="light" : plume crème + encre orange clair, pour les fonds verts (footer)
 * L'onglet du navigateur garde une version avec un carré vert (public/favicon.svg),
 * sinon la plume serait invisible dans un navigateur en thème sombre.
 */
export function LogoMark({ className = 'size-9', tone = 'dark' }) {
  // useId donne un identifiant unique à chaque logo affiché : le <mask> ci-dessous en a besoin,
  // car la page peut contenir plusieurs logos (navbar + footer) et deux id identiques se mélangeraient.
  const maskId = useId()
  const light = tone === 'light'
  const featherColor = light ? '#F6F2EA' : '#1F4D3C'
  const inkColor = light ? '#E8955A' : '#D9762F'

  return (
    // viewBox recadré sur la plume (de x=4 à 28, de y=4 à 28) pour qu'elle remplisse le carré
    <svg viewBox="4 4 24 24" className={className} aria-hidden="true">
      {/*
        Masque : le blanc garde la plume, le noir la « découpe ».
        La tige et les barbes sont donc de vrais trous transparents (on voit le fond à travers).
      */}
      <mask id={maskId}>
        <rect width="32" height="32" fill="white" />
        {/* Tige centrale */}
        <path d="M8 25L21.5 10.5" stroke="black" strokeWidth="1.3" strokeLinecap="round" />
        {/* Trois entailles : les « barbes » de la plume */}
        <path d="M17.6 15.6l3.2 .9M14.6 18.8l3 .8M20.4 12.4l2.4 .6" stroke="black" strokeWidth="1.1" strokeLinecap="round" />
      </mask>
      {/* Forme de la plume (deux courbes qui se rejoignent en pointe), découpée par le masque */}
      <path d="M9.5 23.5C9 15 15 8 25.5 6C24.5 15.5 18 21.5 9.5 23.5Z" fill={featherColor} mask={`url(#${maskId})`} />
      {/* Goutte d'encre au bout de la plume */}
      <circle cx="7.6" cy="25.4" r="2.1" fill={inkColor} />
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
      className={`flex items-center gap-1.5 rounded-lg ${light ? 'text-background' : 'text-foreground'}`}
    >
      <LogoMark className="size-9" tone={tone} />
      <span className="font-display text-[1.4rem] leading-none font-medium tracking-tight">
        {/* Nom de la plateforme : « Learning » en italique orange */}
        E-<span className={`italic ${light ? 'text-accent-light' : 'text-accent'}`}>Learning</span>
      </span>
    </Link>
  )
}
