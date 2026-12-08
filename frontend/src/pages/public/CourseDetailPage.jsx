import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { LevelBadge, StatusBadge } from '../../components/Badges'
import CourseCover from '../../components/CourseCover'
import { EmptyState, ErrorState, PageLoader, Spinner } from '../../components/Feedback'
import Highlight from '../../components/Highlight'
import Icon from '../../components/Icon'
import { ConfirmDialog } from '../../components/Modal'
import ProgressBar from '../../components/ProgressBar'
import ReviewForm from '../../components/ReviewForm'
import { RatingSummary, Stars } from '../../components/StarRating'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatDate, formatDuration, formatRating, getErrorMessage, initials, plural } from '../../utils/format'

/** Détail d'une formation : description, programme, formateur, avis et bouton d'inscription. */
export default function CourseDetailPage() {
  const { slug } = useParams() // le slug vient de l'URL /courses/:slug
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { data, loading, error, reload } = useApi(`/courses/${slug}`)
  const [enrolling, setEnrolling] = useState(false)
  useDocumentTitle(data?.data.title ?? 'Formation')

  if (loading && !data) return <PageLoader />

  if (error) {
    return (
      <div className="container-page py-16">
        {error.status === 404 ? (
          <EmptyState
            icon="book-open"
            title="Formation introuvable"
            description="Cette formation n’existe pas ou n’est pas encore publiée."
            action={
              <Link to="/courses" className="btn btn-primary">
                Retour au catalogue
              </Link>
            }
          />
        ) : (
          <ErrorState message={error.message} onRetry={reload} />
        )}
      </div>
    )
  }

  const course = data.data
  const viewer = data.viewer // null si visiteur non connecté
  const firstLessonId = course.lessons[0]?.id

  async function handleEnroll() {
    // Visiteur : on l'envoie se connecter, puis il reviendra sur cette page
    if (!user) {
      toast('Connectez-vous avec un compte étudiant pour vous inscrire.')
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setEnrolling(true)
    try {
      const response = await api.post(`/courses/${course.id}/enroll`)
      toast.success(response.data.message)
      // On ouvre directement la première leçon
      if (firstLessonId) navigate(`/lessons/${firstLessonId}`)
      else reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <>
      {/* ---------- En-tête : grand bloc vert arrondi ---------- */}
      <section className="container-page pt-4">
        <div className="rounded-[2.5rem] bg-primary px-6 py-10 text-background sm:px-10 lg:py-14">
          {/* Fil d'Ariane */}
          <nav className="mb-6 flex items-center gap-1 text-sm text-background/75" aria-label="Fil d’Ariane">
            <Link to="/courses" className="hover:text-white hover:underline">
              Catalogue
            </Link>
            <Icon name="chevron-right" className="size-4" />
            <Link to={`/courses?category=${course.category.slug}`} className="hover:text-white hover:underline">
              {course.category.name}
            </Link>
          </nav>

          {/* Aperçu d'une formation non publiée (formateur propriétaire ou admin) */}
          {course.status !== 'published' && (
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning">
              <Icon name="eye" className="size-4" />
              <span className="font-semibold">Aperçu :</span> cette formation n’est pas visible dans le catalogue.
              <StatusBadge status={course.status} />
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="flex flex-wrap gap-2">
                <span className="badge bg-white/15 text-white">{course.category.name}</span>
                <LevelBadge level={course.level} />
              </div>
              <h1 className="mt-5 font-display text-4xl leading-[1.1] font-light tracking-tight sm:text-5xl">{course.title}</h1>
              <p className="mt-4 flex items-center gap-2 text-background/85">
                <span className="flex size-8 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                  {initials(course.instructor.name)}
                </span>
                Formation créée par <span className="font-semibold text-white">{course.instructor.name}</span>
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                {/* Pastille blanche : les étoiles et le texte gris restent bien lisibles */}
                <span className="rounded-full bg-white px-3 py-1 text-foreground">
                  <RatingSummary rating={course.average_rating} count={course.reviews_count} />
                </span>
                <span className="flex items-center gap-1.5 text-background/85">
                  <Icon name="users" className="size-4" /> {plural(course.students_count, 'inscrit', 'inscrits')}
                </span>
                <span className="flex items-center gap-1.5 text-background/85">
                  <Icon name="book-open" className="size-4" /> {plural(course.lessons_count, 'leçon', 'leçons')}
                </span>
                <span className="flex items-center gap-1.5 text-background/85">
                  <Icon name="clock" className="size-4" /> {formatDuration(course.total_duration)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-3">
        {/* ---------- Colonne principale ---------- */}
        <div className="space-y-10 lg:col-span-2">
          <section>
            <h2 className="font-display text-3xl font-light">
              À propos de cette <Highlight>formation</Highlight>
            </h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line text-stone-700">{course.description}</p>
          </section>

          <Program course={course} canAccess={viewer?.can_access_content} />

          <section>
            <h2 className="font-display text-3xl font-light">
              Avis des <Highlight>étudiants</Highlight>
            </h2>
            <div className="mt-4 space-y-4">
              {viewer?.can_review && (
                <ReviewForm key={viewer.my_review?.id ?? 'new'} courseId={course.id} myReview={viewer.my_review} onChange={reload} />
              )}
              <ReviewList course={course} isAdmin={user?.role === 'admin'} onChange={reload} />
            </div>
          </section>
        </div>

        {/* ---------- Carte d'action (reste visible au défilement sur grand écran) ---------- */}
        {/* order-first : sur mobile, la carte d'inscription apparaît avant la description */}
        <aside className="order-first lg:order-last">
          <div className="card overflow-hidden rounded-3xl lg:sticky lg:top-24">
            <CourseCover course={course} size="text-7xl" />
            <div className="space-y-4 p-6">
              <ActionPanel
                course={course}
                viewer={viewer}
                user={user}
                firstLessonId={firstLessonId}
                enrolling={enrolling}
                onEnroll={handleEnroll}
              />
              <ul className="space-y-2 border-t border-border pt-4 text-sm text-muted">
                <li className="flex items-center gap-2">
                  <Icon name="book-open" className="size-4 text-primary" /> {plural(course.lessons_count, 'leçon', 'leçons')}
                </li>
                <li className="flex items-center gap-2">
                  <Icon name="clock" className="size-4 text-primary" /> {formatDuration(course.total_duration)} de contenu
                </li>
                <li className="flex items-center gap-2">
                  <Icon name="bar-chart" className="size-4 text-primary" /> Niveau <LevelBadge level={course.level} />
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}

/** Bouton(s) principal(aux) selon la personne qui regarde la page. */
function ActionPanel({ course, viewer, user, firstLessonId, enrolling, onEnroll }) {
  // Étudiant inscrit : progression + continuer
  if (viewer?.is_enrolled) {
    const done = Boolean(viewer.completed_at)
    return (
      <>
        {done ? (
          <p className="flex items-center gap-2 rounded-lg bg-success-soft px-3 py-2 text-sm font-semibold text-success">
            <Icon name="award" className="size-5" /> Formation terminée le {formatDate(viewer.completed_at)}
          </p>
        ) : (
          <ProgressBar percent={viewer.progress.percent} />
        )}
        {viewer.next_lesson_id && (
          <Link to={`/lessons/${viewer.next_lesson_id}`} className="btn btn-primary w-full py-3">
            <Icon name="play-circle" className="size-5" />
            {done ? 'Revoir la formation' : viewer.progress.completed_lessons === 0 ? 'Commencer la formation' : 'Continuer'}
          </Link>
        )}
      </>
    )
  }

  // Formateur propriétaire ou admin : aperçu du contenu
  if (viewer?.can_access_content) {
    return (
      <div className="space-y-2">
        {firstLessonId && (
          <Link to={`/lessons/${firstLessonId}`} className="btn btn-primary w-full">
            <Icon name="eye" className="size-4" /> Aperçu du contenu
          </Link>
        )}
        {viewer.is_owner && (
          <Link to={`/instructor/courses/${course.id}/edit`} className="btn btn-secondary w-full">
            <Icon name="pencil" className="size-4" /> Modifier la formation
          </Link>
        )}
      </div>
    )
  }

  // Formateur (pas propriétaire) : il ne peut pas s'inscrire
  if (user && user.role !== 'student') {
    return <p className="rounded-lg bg-stone-100 px-3 py-2 text-sm text-muted">L’inscription aux formations est réservée aux comptes étudiants.</p>
  }

  // Visiteur ou étudiant non inscrit
  return (
    <>
      <p className="font-display text-3xl font-light">Gratuit</p>
      <button type="button" onClick={onEnroll} className="btn btn-accent w-full py-3 text-base" disabled={enrolling || !firstLessonId}>
        {enrolling && <Spinner />}
        S’inscrire à la formation
      </button>
      {!user && <p className="text-center text-xs text-muted">Un compte étudiant gratuit est nécessaire.</p>}
    </>
  )
}

/** Programme : liste des leçons (cliquables seulement pour les personnes autorisées). */
function Program({ course, canAccess }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-3xl font-light">
          Le <Highlight>programme</Highlight>
        </h2>
        <p className="text-sm text-muted">
          {plural(course.lessons_count, 'leçon', 'leçons')} · {formatDuration(course.total_duration)}
        </p>
      </div>

      {course.lessons.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Le programme de cette formation n’est pas encore disponible.</p>
      ) : (
        <ol className="card mt-4 divide-y divide-border">
          {course.lessons.map((lesson) => {
            const content = (
              <>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold text-muted">
                  {lesson.position}
                </span>
                <span className="flex-1 font-medium">{lesson.title}</span>
                {lesson.has_video && (
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <Icon name="play-circle" className="size-4" /> Vidéo
                  </span>
                )}
                {lesson.has_pdf && (
                  <span className="flex items-center gap-1 text-xs text-muted">
                    <Icon name="file-text" className="size-4" /> PDF
                  </span>
                )}
                <span className="w-16 text-right text-xs text-muted">{formatDuration(lesson.duration_minutes)}</span>
                {canAccess ? (
                  <Icon name="chevron-right" className="size-4 text-muted" />
                ) : (
                  <Icon name="lock" className="size-4 text-stone-400" />
                )}
              </>
            )
            return (
              <li key={lesson.id}>
                {canAccess ? (
                  <Link to={`/lessons/${lesson.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-stone-50">
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3">{content}</div>
                )}
              </li>
            )
          })}
        </ol>
      )}
      {!canAccess && course.lessons.length > 0 && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <Icon name="lock" className="size-3.5" /> Le contenu des leçons est accessible après l’inscription.
        </p>
      )}
    </section>
  )
}

/** Liste des avis + note moyenne. L'admin peut supprimer un avis (modération). */
function ReviewList({ course, isAdmin, onChange }) {
  const [toDelete, setToDelete] = useState(null) // avis en attente de confirmation
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      const response = await api.delete(`/reviews/${toDelete.id}`)
      toast.success(response.data.message)
      setToDelete(null)
      onChange()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  if (course.reviews.length === 0) {
    return <EmptyState icon="message-square" title="Pas encore d’avis" description="Les étudiants inscrits pourront partager leur expérience ici." />
  }

  return (
    <>
      <div className="card flex items-center gap-5 p-5">
        <p className="text-4xl font-extrabold">{formatRating(course.average_rating)}</p>
        <div>
          <Stars rating={course.average_rating} className="size-5" />
          <p className="mt-1 text-sm text-muted">Note moyenne sur {plural(course.reviews_count, 'avis', 'avis')}</p>
        </div>
      </div>

      <ul className="space-y-3">
        {course.reviews.map((review) => (
          <li key={review.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-muted">
                  {initials(review.user.name)}
                </span>
                <div>
                  <p className="text-sm font-semibold">{review.user.name}</p>
                  <p className="text-xs text-muted">{formatDate(review.created_at)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Stars rating={review.rating} />
                <span className="sr-only">{review.rating} sur 5</span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setToDelete(review)}
                    className="btn btn-ghost btn-sm px-2 text-danger hover:bg-danger-soft hover:text-danger"
                    aria-label={`Supprimer l’avis de ${review.user.name}`}
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                )}
              </div>
            </div>
            {review.comment && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-stone-700">{review.comment}</p>}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cet avis ?"
        message={toDelete ? `L’avis de ${toDelete.user.name} sera définitivement supprimé.` : ''}
        confirmLabel="Supprimer"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
