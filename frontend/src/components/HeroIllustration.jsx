import Icon from './Icon'

/**
 * Illustration décorative du haut de l'accueil, construite en SVG + Tailwind (aucune image externe).
 * Elle montre ce que fait la plateforme : une leçon en cours, la progression, une leçon validée.
 * aria-hidden : purement décorative, les lecteurs d'écran l'ignorent.
 */
export default function HeroIllustration() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[30rem]" aria-hidden="true">
      {/* Grande forme teal, aux bords arrondis irréguliers */}
      <svg viewBox="0 0 400 400" className="absolute inset-[6%] h-[88%] w-[88%]">
        <path
          d="M318 64c44 38 62 104 46 166-16 61-66 117-128 134-62 16-136-7-176-58C20 255 14 177 47 118 80 59 152 18 218 18c37 0 72 19 100 46Z"
          className="fill-primary"
        />
      </svg>

      {/* Flèche courbe orange (en haut) */}
      <svg viewBox="0 0 160 70" className="absolute top-[1%] left-[2%] w-[34%] text-accent-bright" fill="none">
        <path d="M6 60C30 18 86 4 140 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M124 14l18 17-24 6" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Flèche courbe teal (en bas) */}
      <svg viewBox="0 0 160 70" className="absolute bottom-[2%] left-[4%] w-[30%] text-primary" fill="none">
        <path d="M150 10C128 52 70 66 18 44" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M34 30L16 44l22 10" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Carte « leçon en cours » */}
      <div className="absolute top-[22%] left-[16%] w-[66%] rounded-xl bg-white p-5 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-lg bg-sun text-ink">
            <Icon name="code" className="size-5" />
          </span>
          <div>
            <p className="text-sm font-bold">Les bases de React</p>
            <p className="text-xs text-muted">Leçon 3 sur 6</p>
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-200">
          <div className="h-2 w-1/2 rounded-full bg-primary" />
        </div>
        <ul className="mt-4 space-y-2.5 text-xs">
          <li className="flex items-center gap-2">
            <Icon name="check-circle" className="size-4 text-success" /> Les composants
          </li>
          <li className="flex items-center gap-2">
            <Icon name="check-circle" className="size-4 text-success" /> Les props
          </li>
          <li className="flex items-center gap-2 font-semibold text-primary">
            <Icon name="play-circle" className="size-4" /> Le state avec useState
          </li>
        </ul>
      </div>

      {/* Tuiles d'icônes flottantes */}
      <span className="absolute top-[8%] right-[6%] flex size-14 items-center justify-center rounded-2xl bg-white shadow-md">
        <Icon name="play-circle" className="size-7 text-accent-bright" />
      </span>
      <span className="absolute top-[56%] left-[2%] flex size-12 items-center justify-center rounded-2xl bg-white shadow-md">
        <Icon name="award" className="size-6 text-sun" />
      </span>
      <span className="absolute right-[3%] bottom-[30%] flex size-12 items-center justify-center rounded-2xl bg-white shadow-md">
        <Icon name="message-square" className="size-6 text-primary" />
      </span>

      {/* Petite carte jaune : leçon validée */}
      <div className="absolute right-[12%] bottom-[11%] flex items-center gap-3 rounded-xl bg-sun px-4 py-3 shadow-lg">
        <span className="flex size-9 items-center justify-center rounded-lg bg-white">
          <Icon name="check-circle" className="size-5 text-primary" />
        </span>
        <span className="text-sm leading-tight font-bold text-ink">
          Leçon terminée
          <span className="block text-xs font-medium">Progression : 50 %</span>
        </span>
      </div>
    </div>
  )
}
