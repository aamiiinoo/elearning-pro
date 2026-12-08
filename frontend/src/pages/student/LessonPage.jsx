import { useState } from 'react'
import { Link, useParams } from 'react-router'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { EmptyState, ErrorState, PageLoader, Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import LessonPdf from '../../components/LessonPdf'
import ProgressBar from '../../components/ProgressBar'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatDuration, getErrorMessage, youtubeEmbedUrl } from '../../utils/format'

/**
 * Lecteur de leçon : vidéo YouTube (si video_url), contenu, bouton « Marquer comme terminée »,
 * leçon précédente / suivante et programme de la formation dans une barre latérale.
 */
export default function LessonPage() {
  const { id } = useParams()
  const { data, loading, error, reload, setData } = useApi(`/lessons/${id}`)
  const [saving, setSaving] = useState(false)
  useDocumentTitle(data?.data.title ?? 'Leçon')

  if (loading && !data) return <PageLoader label="Chargement de la leçon…" />

  if (error) {
    return (
      <div className="container-page py-16">
        {error.status === 403 || error.status === 404 ? (
          <EmptyState
            icon={error.status === 403 ? 'lock' : 'book-open'}
            title={error.status === 403 ? 'Contenu réservé' : 'Leçon introuvable'}
            description={error.message}
            action={
              <Link to="/courses" className="btn btn-primary">
                Voir le catalogue
              </Link>
            }
          />
        ) : (
          <ErrorState message={error.message} onRetry={reload} />
        )}
      </div>
    )
  }

  const lesson = data.data
  const { course, navigation, progress } = data
  const embedUrl = youtubeEmbedUrl(lesson.video_url)
  const index = course.lessons.findIndex((item) => item.id === lesson.id)
  // Le contenu est découpé en paragraphes (séparés par une ligne vide)
  const paragraphs = lesson.content.split(/\n\s*\n/)

  async function toggleComplete() {
    setSaving(true)
    try {
      // POST = marquer comme terminée, DELETE = annuler
      const response = data.is_completed
        ? await api.delete(`/lessons/${lesson.id}/complete`)
        : await api.post(`/lessons/${lesson.id}/complete`)
      const result = response.data.data

      // Mise à jour locale (sans recharger la page) : bouton, barre de progression, coche du programme
      setData((previous) => ({
        ...previous,
        is_completed: result.is_completed,
        progress: result.progress,
        course: {
          ...previous.course,
          lessons: previous.course.lessons.map((item) =>
            item.id === lesson.id ? { ...item, is_completed: result.is_completed } : item,
          ),
        },
      }))

      // Formation terminée : le message de félicitations reste affiché plus longtemps
      toast.success(response.data.message, { duration: result.course_completed && result.is_completed ? 5000 : 3500 })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container-page py-8">
      {/* Fil d'Ariane */}
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted" aria-label="Fil d’Ariane">
        <Link to={`/courses/${course.slug}`} className="flex items-center gap-1 hover:text-primary">
          <Icon name="arrow-left" className="size-4" /> {course.title}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* ---------- Programme : repliable sur mobile, barre latérale sur ordinateur ---------- */}
        <details className="card lg:hidden">
          <summary className="flex cursor-pointer items-center justify-between px-4 py-3 font-semibold">
            Programme ({course.lessons.filter((item) => item.is_completed).length}/{course.lessons.length})
            <Icon name="chevron-down" className="size-4" />
          </summary>
          <ProgramList course={course} currentId={lesson.id} />
        </details>

        <aside className="hidden lg:block">
          <div className="card sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto">
            <div className="border-b border-border p-4">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">Programme</p>
              <p className="mt-1 font-bold">{course.title}</p>
              {progress && <ProgressBar percent={progress.percent} className="mt-4" />}
            </div>
            <ProgramList course={course} currentId={lesson.id} />
          </div>
        </aside>

        {/* ---------- Contenu de la leçon ---------- */}
        <article className="min-w-0">
          {!data.can_complete && (
            <p className="mb-4 flex items-center gap-2 rounded-lg bg-stone-100 px-4 py-2.5 text-sm text-muted">
              <Icon name="eye" className="size-4" /> Mode aperçu : la progression n’est enregistrée que pour les étudiants inscrits.
            </p>
          )}

          <p className="text-sm font-semibold text-primary">
            Leçon {index + 1} sur {course.lessons.length}
            {lesson.duration_minutes && <span className="font-normal text-muted"> · {formatDuration(lesson.duration_minutes)}</span>}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{lesson.title}</h1>

          {/* Vidéo YouTube intégrée (seulement si la leçon a une video_url valide) */}
          {embedUrl && (
            <div className="mt-6 aspect-video overflow-hidden rounded-xl bg-stone-900 shadow-sm">
              <iframe
                src={embedUrl}
                title={`Vidéo : ${lesson.title}`}
                className="size-full"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          )}

          {/* Support PDF (seulement si le formateur en a ajouté un). key : on repart de zéro à chaque leçon */}
          {lesson.has_pdf && <LessonPdf key={lesson.id} lessonId={lesson.id} fileName={lesson.pdf_name} />}

          <div className="card mt-6 space-y-4 p-6 leading-relaxed text-stone-700 sm:p-8 sm:text-[17px]">
            {paragraphs.map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Bouton de complétion */}
          {data.can_complete && (
            <div
              className={`mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border p-5 sm:flex-row sm:items-center ${
                data.is_completed ? 'border-success/30 bg-success-soft' : 'border-border bg-white'
              }`}
            >
              <p className="flex items-center gap-2 font-semibold">
                {data.is_completed ? (
                  <>
                    <Icon name="check-circle" className="size-5 text-success" /> Leçon terminée
                  </>
                ) : (
                  'Vous avez terminé cette leçon ?'
                )}
              </p>
              <button
                type="button"
                onClick={toggleComplete}
                disabled={saving}
                className={`btn ${data.is_completed ? 'btn-secondary' : 'btn-primary'}`}
              >
                {saving ? <Spinner /> : <Icon name={data.is_completed ? 'x-circle' : 'check'} className="size-4" />}
                {data.is_completed ? 'Marquer comme non terminée' : 'Marquer comme terminée'}
              </button>
            </div>
          )}

          {/* Navigation précédente / suivante */}
          <div className="mt-6 flex justify-between gap-3">
            {navigation.previous_lesson_id ? (
              <Link to={`/lessons/${navigation.previous_lesson_id}`} className="btn btn-secondary">
                {/* Libellé court sur mobile pour que le bouton tienne sur une ligne */}
                <Icon name="chevron-left" className="size-4" />
                <span className="sm:hidden">Précédente</span>
                <span className="hidden sm:inline">Leçon précédente</span>
              </Link>
            ) : (
              <span />
            )}
            {navigation.next_lesson_id ? (
              <Link to={`/lessons/${navigation.next_lesson_id}`} className={`btn ${data.is_completed ? 'btn-primary' : 'btn-secondary'}`}>
                <span className="sm:hidden">Suivante</span>
                <span className="hidden sm:inline">Leçon suivante</span>
                <Icon name="chevron-right" className="size-4" />
              </Link>
            ) : (
              <Link to={`/courses/${course.slug}`} className="btn btn-secondary">
                Retour à la formation
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  )
}

/** Liste des leçons, avec une coche pour celles terminées et la leçon courante mise en avant. */
function ProgramList({ course, currentId }) {
  return (
    <ol className="p-2">
      {course.lessons.map((item, index) => {
        const current = item.id === currentId
        return (
          <li key={item.id}>
            <Link
              to={`/lessons/${item.id}`}
              aria-current={current ? 'page' : undefined}
              className={`flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                current ? 'bg-primary-soft font-semibold text-primary' : 'hover:bg-stone-50'
              }`}
            >
              {item.is_completed ? (
                <Icon name="check-circle" className="mt-0.5 size-5 shrink-0 text-success" />
              ) : (
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-stone-300 text-[10px] font-bold text-muted">
                  {index + 1}
                </span>
              )}
              <span className="flex-1">
                {item.title}
                <span className="sr-only">{item.is_completed ? ' (terminée)' : ''}</span>
              </span>
              <span className="shrink-0 text-xs font-normal text-muted">{formatDuration(item.duration_minutes)}</span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
