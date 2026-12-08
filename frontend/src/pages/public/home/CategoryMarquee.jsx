import { Link } from 'react-router'

/**
 * Bandeau des catégories qui défile horizontalement (animation CSS « marquee »).
 * Pilules alternées : vert plein / contour. Chaque pilule ouvre le catalogue filtré.
 *
 * Astuce du défilement infini : la bande contient DEUX copies identiques de la liste,
 * et l'animation la décale de 50 % (la largeur d'une copie) puis recommence.
 * La deuxième copie est cachée aux lecteurs d'écran et au clavier (aria-hidden, tabIndex -1).
 * Survol ou focus : le défilement se met en pause. « Réduire les animations » : il s'arrête
 * et le bandeau se parcourt à la main (index.css).
 */
export default function CategoryMarquee({ categories }) {
  if (categories.length === 0) return null

  // Avec peu de catégories, on répète la liste pour que la bande dépasse la largeur de l'écran
  const repeated = categories.length < 8 ? [...categories, ...categories] : categories

  return (
    <section aria-labelledby="categories-title" className="overflow-x-auto py-6 [scrollbar-width:none] motion-safe:overflow-hidden">
      <h2 id="categories-title" className="sr-only">
        Catégories de formations
      </h2>
      <div className="marquee-track flex w-max animate-marquee hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex gap-4 pr-4" aria-hidden={copy === 1 ? 'true' : undefined}>
            {repeated.map((category, index) => (
              // Les répétitions sont cachées aux lecteurs d'écran (chaque catégorie n'est lue qu'une fois)
              <li key={`${category.id}-${index}`} aria-hidden={index >= categories.length ? 'true' : undefined}>
                <Link
                  to={`/courses?category=${category.slug}`}
                  tabIndex={copy === 1 || index >= categories.length ? -1 : undefined}
                  className={`block rounded-full border-2 border-primary px-8 py-3 font-display text-3xl font-light whitespace-nowrap italic transition-colors duration-200 sm:text-4xl ${
                    index % 2 === 0
                      ? 'bg-primary text-background hover:bg-primary-hover'
                      : 'bg-transparent text-primary hover:bg-primary-soft'
                  }`}
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
