import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../api/axios'
import { EmptyState, ErrorState, PageLoader } from '../../../components/Feedback'
import Icon from '../../../components/Icon'
import { ConfirmDialog } from '../../../components/Modal'
import { useApi } from '../../../hooks/useApi'
import { formatDuration, getErrorMessage } from '../../../utils/format'
import LessonFormModal from './LessonFormModal'

/**
 * Gestion des leçons d'une formation : ajout, modification, suppression et ordre.
 * L'ordre se change avec les flèches ↑ / ↓ (utilisable au clavier, contrairement au glisser-déposer).
 * onChange() prévient la page parente (nombre de leçons, durée totale...).
 */
export default function LessonManager({ courseId, onChange }) {
  const { data, loading, error, reload, setData } = useApi(`/instructor/courses/${courseId}/lessons`)
  const [modal, setModal] = useState({ open: false, lesson: null }) // fenêtre d'ajout / modification
  const [toDelete, setToDelete] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading && !data) return <PageLoader label="Chargement des leçons…" />
  if (error) return <ErrorState message={error.message} onRetry={reload} />

  const lessons = data.data

  /** Échange une leçon avec sa voisine (direction = -1 pour monter, +1 pour descendre). */
  async function move(index, direction) {
    const reordered = [...lessons]
    const target = index + direction
    // Échange des deux cases avec une variable temporaire
    const temp = reordered[index]
    reordered[index] = reordered[target]
    reordered[target] = temp

    // Mise à jour immédiate de l'affichage ("optimiste"), puis enregistrement
    setData({ ...data, data: reordered.map((lesson, i) => ({ ...lesson, position: i + 1 })) })
    setBusy(true)
    try {
      await api.put(`/instructor/courses/${courseId}/lessons/reorder`, {
        lessons: reordered.map((lesson) => lesson.id),
      })
      toast.success('Ordre des leçons enregistré.', { id: 'reorder' })
    } catch (err) {
      toast.error(getErrorMessage(err))
      reload() // en cas d'erreur, on recharge l'ordre réel depuis l'API
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      const response = await api.delete(`/instructor/courses/${courseId}/lessons/${toDelete.id}`)
      toast.success(response.data.message)
      setToDelete(null)
      reload()
      onChange()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function handleSaved() {
    setModal({ open: false, lesson: null })
    reload()
    onChange()
  }

  return (
    <div>
      {lessons.length === 0 ? (
        <EmptyState
          icon="file-text"
          title="Aucune leçon pour le moment"
          description="Ajoutez votre première leçon : un titre, un contenu et, si vous le souhaitez, une vidéo YouTube et/ou un fichier PDF."
        />
      ) : (
        <ol className="divide-y divide-border rounded-xl border border-border">
          {lessons.map((lesson, index) => (
            <li key={lesson.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{lesson.title}</p>
                <p className="flex gap-3 text-xs text-muted">
                  <span>{formatDuration(lesson.duration_minutes)}</span>
                  {lesson.video_url && (
                    <span className="flex items-center gap-1">
                      <Icon name="play-circle" className="size-3.5" /> Vidéo
                    </span>
                  )}
                  {lesson.has_pdf && (
                    <span className="flex items-center gap-1">
                      <Icon name="file-text" className="size-3.5" /> PDF
                    </span>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || busy}
                    className="btn btn-ghost btn-sm px-2"
                    aria-label={`Monter « ${lesson.title} »`}
                  >
                    <Icon name="arrow-up" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === lessons.length - 1 || busy}
                    className="btn btn-ghost btn-sm px-2"
                    aria-label={`Descendre « ${lesson.title} »`}
                  >
                    <Icon name="arrow-down" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal({ open: true, lesson })}
                    className="btn btn-ghost btn-sm px-2"
                    aria-label={`Modifier « ${lesson.title} »`}
                  >
                    <Icon name="pencil" className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(lesson)}
                    className="btn btn-ghost btn-sm px-2 text-danger hover:bg-danger-soft hover:text-danger"
                    aria-label={`Supprimer « ${lesson.title} »`}
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </div>
            </li>
          ))}
        </ol>
      )}

      <button type="button" onClick={() => setModal({ open: true, lesson: null })} className="btn btn-secondary mt-4">
        <Icon name="plus" className="size-4" /> Ajouter une leçon
      </button>

      <LessonFormModal
        open={modal.open}
        courseId={courseId}
        lesson={modal.lesson}
        onClose={() => setModal({ open: false, lesson: null })}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette leçon ?"
        message={toDelete ? `« ${toDelete.title} » sera supprimée. Les leçons suivantes seront renumérotées.` : ''}
        confirmLabel="Supprimer"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
