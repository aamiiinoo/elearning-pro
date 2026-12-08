import { Link } from 'react-router'
import Highlight from '../../../components/Highlight'
import Icon from '../../../components/Icon'
import Reveal from '../../../components/Reveal'
import { formatRating, initials, plural } from '../../../utils/format'

/**
 * « Nos formateurs » : cartes photo verticales avec nom, spécialité (catégorie principale)
 * et note moyenne. Données réelles : GET /api/instructors.
 * Sans photo, la carte affiche les initiales sur un fond coloré.
 */
export default function InstructorsSection({ instructors }) {
  if (instructors.length === 0) return null

  return (
    <Reveal as="section" aria-labelledby="instructors-title" className="container-page pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="instructors-title" className="section-title">
          Apprenez avec des <Highlight>formateurs</Highlight> passionnés
        </h2>
        <p className="section-subtitle">Ils conçoivent les formations leçon par leçon et suivent la progression de leurs étudiants.</p>
      </div>

      <ul className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {instructors.map((instructor) => (
          <li key={instructor.id} className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-primary">
            {instructor.avatar_url ? (
              <img
                src={instructor.avatar_url}
                alt={`Portrait de ${instructor.name}`}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <span className="flex size-full items-center justify-center font-display text-7xl font-light text-background/80" aria-hidden="true">
                {initials(instructor.name)}
              </span>
            )}

            {/* Spécialité (en haut à gauche) et note (en haut à droite) */}
            {instructor.main_category && (
              <Link
                to={`/courses?category=${instructor.main_category.slug}`}
                className="badge absolute top-4 left-4 bg-white/90 text-primary backdrop-blur hover:bg-white"
              >
                {instructor.main_category.name}
              </Link>
            )}
            {instructor.average_rating !== null && (
              <span className="badge absolute top-4 right-4 bg-primary/90 text-white">
                <Icon name="star" className="size-3.5 text-sun" fill="currentColor" />
                {formatRating(instructor.average_rating)}
                <span className="sr-only"> sur 5 de note moyenne</span>
              </span>
            )}

            {/* Nom et chiffres, sur un dégradé sombre pour rester lisibles */}
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent p-6 pt-20 text-white">
              <h3 className="font-display text-3xl font-light">{instructor.name}</h3>
              <p className="mt-1 text-sm text-white/85">
                {plural(instructor.courses_count, 'formation publiée', 'formations publiées')} ·{' '}
                {plural(instructor.students_count, 'inscrit', 'inscrits')}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
