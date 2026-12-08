/**
 * Mot mis en avant dans un titre : italique orange + trait « dessiné à la main » en SVG.
 *
 * Exemple : <h2>Construisez votre <Highlight>avenir</Highlight></h2>
 *
 * Props :
 * - variant : "underline" (soulignement, par défaut) ou "circle" (le mot est entouré)
 * - tone    : "dark" sur fond clair (orange foncé, contraste AA) ou "light" sur fond vert
 */
export default function Highlight({ children, variant = 'underline', tone = 'dark' }) {
  const textColor = tone === 'light' ? 'text-accent-light' : 'text-accent'

  return (
    // Le cercle déborde autour du mot : on lui laisse un peu de place à gauche et à droite
    <span className={`relative inline-block whitespace-nowrap italic ${textColor} ${variant === 'circle' ? 'mx-[0.18em]' : ''}`}>
      {/* Le mot reste du vrai texte : lisible par les lecteurs d'écran et sélectionnable */}
      <span className="relative z-10">{children}</span>

      {variant === 'circle' ? (
        // Boucle ouverte autour du mot (deux tours qui ne se referment pas, comme au stylo)
        <svg
          viewBox="0 0 200 60"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-[0.22em] -inset-y-[0.16em] h-[calc(100%+0.32em)] w-[calc(100%+0.44em)] text-accent-bright"
        >
          <path
            d="M152 7C96-1 14 7 6 30c-6 19 62 28 124 25 52-3 70-20 58-34-9-10-46-15-84-11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : (
        // Soulignement en deux coups de crayon légèrement ondulés
        <svg
          viewBox="0 0 200 16"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[0.18em] left-0 h-[0.34em] w-full text-accent-bright"
        >
          <path
            d="M3 10C45 4 105 3 197 7M24 14c48-4 98-5 150-2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
    </span>
  )
}
