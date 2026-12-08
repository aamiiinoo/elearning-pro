/**
 * En-tête de section des pages publiques : grand titre serif (avec un mot <Highlight>)
 * et une phrase d'explication.
 *
 * Props :
 * - title    : le titre (peut contenir <Highlight>)
 * - subtitle : phrase sous le titre (facultative)
 * - align    : "center" (par défaut) ou "left"
 * - as       : balise du titre ("h2" par défaut, "h1" pour le titre d'une page)
 * - tone     : "dark" sur fond clair, "light" sur fond vert
 * - action   : élément affiché à droite quand align="left" (ex. un lien « Tout voir »)
 */
export default function SectionHeading({ title, subtitle, align = 'center', as: Tag = 'h2', tone = 'dark', action, id }) {
  const light = tone === 'light'
  const centered = align === 'center'

  return (
    <div className={centered ? 'mx-auto max-w-2xl text-center' : 'flex flex-wrap items-end justify-between gap-6'}>
      <div className={centered ? '' : 'max-w-2xl'}>
        <Tag id={id} className={`section-title ${light ? 'text-background' : ''}`}>
          {title}
        </Tag>
        {subtitle && <p className={`section-subtitle ${light ? 'text-background/80' : ''}`}>{subtitle}</p>}
      </div>
      {!centered && action}
    </div>
  )
}
