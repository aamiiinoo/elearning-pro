import { Link } from 'react-router'
import { LEVELS, formatDuration, formatRating, initials, plural } from '../utils/format'
import CourseCover from './CourseCover'
import Icon from './Icon'
import { Stars } from './StarRating'

/**
 * Carte « riche » d'une formation (catalogue et accueil) : couverture avec la catégorie,
 * titre, formateur, leçons, durée, niveau, note + nombre d'avis, bouton « Voir la formation ».
 * Toute la carte est cliquable (le lien du titre la recouvre).
 */
export default function CourseCard({ course }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
      {/* Couverture + catégorie posée dessus */}
      <div className="relative overflow-hidden rounded-2xl">
        <CourseCover course={course} className="transition-transform duration-500 group-hover:scale-[1.04]" />
        {course.category && (
          <span className="badge absolute top-3 left-3 bg-white/95 text-primary shadow-sm">{course.category.name}</span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        {/* Formateur */}
        {course.instructor && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary-soft text-[0.65rem] font-bold text-primary" aria-hidden="true">
              {initials(course.instructor.name)}
            </span>
            {course.instructor.name}
          </p>
        )}

        <h3 className="mt-2 line-clamp-2 font-display text-xl leading-snug font-medium">
          {/* Le lien couvre toute la carte grâce à "after:absolute after:inset-0" */}
          <Link to={`/courses/${course.slug}`} className="after:absolute after:inset-0 after:rounded-3xl group-hover:text-primary">
            {course.title}
          </Link>
        </h3>

        {/* Leçons, durée, niveau */}
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <li className="flex items-center gap-1">
            <Icon name="book-open" className="size-4" /> {plural(course.lessons_count ?? 0, 'leçon', 'leçons')}
          </li>
          <li className="flex items-center gap-1">
            <Icon name="clock" className="size-4" /> {formatDuration(course.total_duration)}
          </li>
          <li className="flex items-center gap-1">
            <Icon name="bar-chart" className="size-4" /> {LEVELS[course.level]}
          </li>
        </ul>

        {/* Note + nombre d'avis */}
        <div className="mt-3 flex items-center gap-2 text-sm">
          {course.average_rating !== null && course.average_rating !== undefined ? (
            <>
              <Stars rating={course.average_rating} />
              <span className="font-semibold">{formatRating(course.average_rating)}</span>
              <span className="text-muted">({plural(course.reviews_count ?? 0, 'avis', 'avis')})</span>
            </>
          ) : (
            <span className="text-muted">Pas encore d’avis</span>
          )}
        </div>

        {/* Bas de carte : inscrits + bouton (visuel : c'est le lien du titre qui est cliquable) */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="flex items-center gap-1 text-xs text-muted">
            {course.students_count !== undefined && (
              <>
                <Icon name="users" className="size-4" /> {plural(course.students_count, 'inscrit', 'inscrits')}
              </>
            )}
          </span>
          <span className="btn btn-sm btn-dark pointer-events-none pr-1.5 group-hover:bg-accent" aria-hidden="true">
            Voir la formation
            <span className="flex size-5 items-center justify-center rounded-full bg-white text-primary group-hover:text-accent">
              <Icon name="arrow-right" className="size-3" />
            </span>
          </span>
        </div>
      </div>
    </article>
  )
}

/** Carte « squelette » grise affichée pendant le chargement (évite que la page saute). */
export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-white p-3" aria-hidden="true">
      <div className="aspect-video animate-pulse rounded-2xl bg-stone-200" />
      <div className="space-y-3 px-2 py-4">
        <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200" />
      </div>
    </div>
  )
}
