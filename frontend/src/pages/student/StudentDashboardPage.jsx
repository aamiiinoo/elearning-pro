import { Link } from 'react-router'
import CourseCover from '../../components/CourseCover'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import ProgressBar from '../../components/ProgressBar'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { timeAgo } from '../../utils/format'

/** Lien pour continuer une formation : la dernière leçon ouverte, sinon la page de la formation. */
function resumeLink(enrollment) {
  return enrollment.last_lesson_id ? `/lessons/${enrollment.last_lesson_id}` : `/courses/${enrollment.course.slug}`
}

/**
 * Tableau de bord étudiant : formations en cours et terminées, progression globale,
 * dernière formation consultée avec le bouton « Reprendre l'apprentissage ».
 * Toutes les valeurs sont calculées à partir de GET /my/enrollments.
 */
export default function StudentDashboardPage() {
  useDocumentTitle('Tableau de bord')
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi('/my/enrollments')

  if (loading && !data) return <PageLoader />

  const firstName = user.name.split(' ')[0]
  const enrollments = data?.data ?? []
  const inProgress = enrollments.filter((item) => !item.is_completed)
  const completed = enrollments.filter((item) => item.is_completed)

  // Progression globale = toutes les leçons terminées / toutes les leçons de mes formations
  const doneLessons = enrollments.reduce((sum, item) => sum + item.progress.completed_lessons, 0)
  const totalLessons = enrollments.reduce((sum, item) => sum + item.progress.total_lessons, 0)
  const globalPercent = totalLessons > 0 ? Math.round((doneLessons * 100) / totalLessons) : 0

  // Dernière formation consultée : la date d'accès la plus récente.
  // Les dates ISO se comparent directement comme du texte ("2026-11-22..." > "2026-10-08...").
  const consulted = enrollments.filter((item) => item.last_accessed_at)
  const last =
    consulted.reduce((latest, item) => (item.last_accessed_at > latest.last_accessed_at ? item : latest), consulted[0]) ??
    inProgress[0] // jamais rien ouvert : on propose la première formation en cours

  return (
    <div className="container-page py-8 lg:py-10">
      <PageHeader title={`Bonjour ${firstName}`} description="Voici où vous en êtes dans vos formations." />

      {error ? (
        <div className="mt-8">
          <ErrorState message={error.message} onRetry={reload} />
        </div>
      ) : enrollments.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon="compass"
            title="Commencez votre première formation"
            description="Vous n’êtes inscrit à aucune formation pour le moment. L’inscription est gratuite."
            action={
              <Link to="/courses" className="btn btn-primary">
                Explorer le catalogue
              </Link>
            }
          />
        </div>
      ) : (
        <>
          {/* Dernière formation consultée */}
          {last && <ResumeCard enrollment={last} />}

          {/* Chiffres clés */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon="trending-up" label="Formations en cours" value={inProgress.length} />
            <StatCard icon="award" label="Formations terminées" value={completed.length} tone="success" />
            <StatCard icon="target" label="Progression globale" value={`${globalPercent} %`} detail="Toutes formations confondues" tone="accent" />
            <StatCard icon="check-circle" label="Leçons terminées" value={doneLessons} detail={`sur ${totalLessons} leçons au total`} />
          </div>

          {/* Formations en cours */}
          <section className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl font-bold">En cours</h2>
              <Link to="/my-courses" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                Toutes mes formations <Icon name="arrow-right" className="size-4" />
              </Link>
            </div>

            {inProgress.length === 0 ? (
              <div className="card mt-4 flex flex-col items-center gap-3 p-8 text-center">
                <Icon name="award" className="size-8 text-success" />
                <p className="font-semibold">Bravo, vous avez terminé toutes vos formations !</p>
                <Link to="/courses" className="btn btn-secondary btn-sm">
                  Trouver une nouvelle formation
                </Link>
              </div>
            ) : (
              <ul className="card mt-4 divide-y divide-border">
                {inProgress.map((enrollment) => (
                  <li key={enrollment.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5">
                    <div className="w-full shrink-0 overflow-hidden rounded-lg sm:w-32">
                      <CourseCover course={enrollment.course} size="text-2xl" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{enrollment.course.title}</p>
                      <p className="text-xs text-muted">par {enrollment.course.instructor?.name}</p>
                      <ProgressBar percent={enrollment.progress.percent} className="mt-2 max-w-md" />
                    </div>
                    <Link to={resumeLink(enrollment)} className="btn btn-secondary btn-sm shrink-0">
                      Continuer <Icon name="arrow-right" className="size-3.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}

/** Grande carte « Reprendre l'apprentissage ». */
function ResumeCard({ enrollment }) {
  const { course, progress } = enrollment

  return (
    <section className="card mt-8 flex flex-col overflow-hidden md:flex-row" aria-labelledby="resume-title">
      <div className="md:w-72 md:shrink-0">
        {/* Sur grand écran, l'image remplit toute la hauteur de la carte */}
        <CourseCover course={course} className="md:aspect-auto md:h-full" />
      </div>
      <div className="flex flex-1 flex-col justify-center p-6">
        <p className="eyebrow">
          {enrollment.last_accessed_at ? 'Dernière formation consultée' : 'À commencer'}
        </p>
        <h2 id="resume-title" className="mt-2 text-2xl font-bold">
          {course.title}
        </h2>
        <p className="mt-1 text-sm text-muted">
          par {course.instructor?.name}
          {enrollment.last_accessed_at && ` · ouverte ${timeAgo(enrollment.last_accessed_at)}`}
        </p>
        <ProgressBar percent={progress.percent} className="mt-4 max-w-lg" />
        <p className="mt-2 text-xs text-muted">
          {progress.completed_lessons} / {progress.total_lessons} leçons terminées
        </p>
        <div className="mt-5">
          <Link to={resumeLink(enrollment)} className="btn btn-primary">
            <Icon name="play-circle" className="size-4" /> Reprendre l’apprentissage
          </Link>
        </div>
      </div>
    </section>
  )
}
