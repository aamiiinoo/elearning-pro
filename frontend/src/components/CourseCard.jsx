import { Link } from 'react-router'
import { formatDuration, plural } from '../utils/format'
import { LevelBadge } from './Badges'
import CourseCover from './CourseCover'
import Icon from './Icon'
import { RatingSummary } from './StarRating'

/** Carte d'une formation dans le catalogue et sur l'accueil. Toute la carte est cliquable. */
export default function CourseCard({ course }) {
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <div className="overflow-hidden">
        <CourseCover course={course} className="transition-transform duration-300 group-hover:scale-[1.03]" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {course.category && <span className="badge bg-primary-soft text-primary">{course.category.name}</span>}
          <LevelBadge level={course.level} />
        </div>

        <h3 className="line-clamp-2 text-lg leading-snug font-bold">
          {/* Le lien couvre toute la carte grâce à "after:absolute after:inset-0" */}
          <Link to={`/courses/${course.slug}`} className="after:absolute after:inset-0 group-hover:text-primary">
            {course.title}
          </Link>
        </h3>
        {course.instructor && <p className="mt-1 text-sm text-muted">par {course.instructor.name}</p>}

        <div className="mt-3">
          <RatingSummary rating={course.average_rating} count={course.reviews_count} />
        </div>

        {/* Infos en bas de carte : leçons, durée, étudiants */}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted">
          <span className="flex items-center gap-1">
            <Icon name="book-open" className="size-4" /> {plural(course.lessons_count ?? 0, 'leçon', 'leçons')}
          </span>
          <span className="flex items-center gap-1">
            <Icon name="clock" className="size-4" /> {formatDuration(course.total_duration)}
          </span>
          {course.students_count !== undefined && (
            <span className="flex items-center gap-1">
              <Icon name="users" className="size-4" /> {plural(course.students_count, 'inscrit', 'inscrits')}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

/** Carte « squelette » grise affichée pendant le chargement (évite que la page saute). */
export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="aspect-video animate-pulse bg-stone-200" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-stone-200" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200" />
      </div>
    </div>
  )
}
