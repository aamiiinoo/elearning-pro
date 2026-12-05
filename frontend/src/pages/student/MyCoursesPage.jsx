import { useState } from 'react'
import { Link } from 'react-router'
import CourseCover from '../../components/CourseCover'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import ProgressBar from '../../components/ProgressBar'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { formatDate } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

// Onglets de filtre
const TABS = [
  { value: 'all', label: 'Toutes' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Terminées' },
]

/** Espace étudiant : les formations auxquelles je suis inscrit, avec ma progression. */
export default function MyCoursesPage() {
  useDocumentTitle('Mes formations')
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi('/my/enrollments')
  const [tab, setTab] = useState('all')

  if (loading && !data) return <PageLoader />

  const enrollments = data?.data ?? []
  const completed = enrollments.filter((item) => item.is_completed)
  const inProgress = enrollments.filter((item) => !item.is_completed)
  const shown = tab === 'completed' ? completed : tab === 'in_progress' ? inProgress : enrollments

  return (
    <div className="container-page py-8 lg:py-10">
      <header>
        <h1 className="text-3xl font-bold">Mes formations</h1>
        <p className="mt-2 text-muted">Bonjour {user.name.split(' ')[0]}, reprenez là où vous vous êtes arrêté.</p>
      </header>

      {error ? (
        <div className="mt-8">
          <ErrorState message={error.message} onRetry={reload} />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon="book-open"
            title="Vous n’êtes inscrit à aucune formation"
            description="Parcourez le catalogue et inscrivez-vous gratuitement à une première formation."
            action={
              <Link to="/courses" className="btn btn-primary">
                Explorer le catalogue
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* Résumé chiffré */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <SummaryCard icon="book-open" label="Formations suivies" value={enrollments.length} />
            <SummaryCard icon="trending-up" label="En cours" value={inProgress.length} />
            <SummaryCard icon="award" label="Terminées" value={completed.length} />
          </div>

          {/* Onglets */}
          <div className="mt-8 flex gap-1 border-b border-border" role="tablist" aria-label="Filtrer mes formations">
            {TABS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={tab === item.value}
                onClick={() => setTab(item.value)}
                className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
                  tab === item.value ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {shown.length === 0 ? (
            <p className="py-12 text-center text-muted">
              {tab === 'completed' ? 'Aucune formation terminée pour le moment. Courage !' : 'Aucune formation en cours.'}
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((enrollment) => (
                <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function SummaryCard({ icon, label, value }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <Icon name={icon} />
      </span>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted">{label}</p>
      </div>
    </div>
  )
}

/** Carte d'une formation suivie, avec sa barre de progression. */
function EnrollmentCard({ enrollment }) {
  const { course, progress } = enrollment

  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative">
        <CourseCover course={course} />
        {/* Statut de la formation pour l'étudiant */}
        {enrollment.is_completed ? (
          <span className="badge absolute top-3 left-3 bg-white text-success shadow">
            <Icon name="check-circle" className="size-3.5" /> Terminée
          </span>
        ) : (
          <span className="badge absolute top-3 left-3 bg-white text-primary shadow">
            <Icon name="trending-up" className="size-3.5" /> En cours
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-primary">{course.category?.name}</p>
        <h2 className="mt-1 line-clamp-2 text-lg leading-snug font-bold">{course.title}</h2>
        <p className="mt-1 text-sm text-muted">par {course.instructor?.name}</p>

        <div className="mt-auto pt-5">
          <ProgressBar percent={progress.percent} />
          <p className="mt-2 text-xs text-muted">
            {progress.completed_lessons} / {progress.total_lessons} leçons terminées
            {enrollment.is_completed && ` · le ${formatDate(enrollment.completed_at)}`}
          </p>
          {/* En cours : on reprend directement à la dernière leçon ouverte */}
          <Link
            to={!enrollment.is_completed && enrollment.last_lesson_id ? `/lessons/${enrollment.last_lesson_id}` : `/courses/${course.slug}`}
            className={`btn mt-4 w-full ${enrollment.is_completed ? 'btn-secondary' : 'btn-primary'}`}
          >
            {enrollment.is_completed ? 'Revoir la formation' : progress.completed_lessons === 0 ? 'Commencer' : 'Continuer'}
            <Icon name="arrow-right" className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}
