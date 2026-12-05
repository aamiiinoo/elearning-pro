import { useState } from 'react'
import { Link } from 'react-router'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { LevelBadge, StatusBadge } from '../../components/Badges'
import CourseCover from '../../components/CourseCover'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import { ConfirmDialog } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { useApi } from '../../hooks/useApi'
import { formatRating, getErrorMessage, plural } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

const FILTERS = [
  { value: '', label: 'Toutes' },
  { value: 'draft', label: 'Brouillons' },
  { value: 'pending', label: 'En attente' },
  { value: 'published', label: 'Publiées' },
  { value: 'rejected', label: 'Refusées' },
]

/** Liste des formations du formateur connecté, tous statuts confondus. */
export default function InstructorCoursesPage() {
  useDocumentTitle('Mes formations')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi('/instructor/courses', { status, page })
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  function changeFilter(value) {
    setStatus(value)
    setPage(1)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const response = await api.delete(`/instructor/courses/${toDelete.id}`)
      toast.success(response.data.message)
      setToDelete(null)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="container-page py-10">
      <PageHeader
        title="Mes formations"
        description="Créez, modifiez et suivez vos formations."
        actions={
          <Link to="/instructor/courses/new" className="btn btn-primary">
            <Icon name="plus" className="size-4" /> Nouvelle formation
          </Link>
        }
      />

      {/* Filtre par statut */}
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => changeFilter(filter.value)}
            aria-pressed={status === filter.value}
            className={`btn btn-sm ${status === filter.value ? 'btn-primary' : 'btn-secondary'}`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <PageLoader />
        ) : data.data.length === 0 ? (
          <EmptyState
            icon="book-open"
            title={status ? 'Aucune formation avec ce statut' : 'Aucune formation pour le moment'}
            description={status ? 'Choisissez un autre filtre.' : 'Lancez-vous : créez votre première formation.'}
            action={
              !status && (
                <Link to="/instructor/courses/new" className="btn btn-primary">
                  <Icon name="plus" className="size-4" /> Créer une formation
                </Link>
              )
            }
          />
        ) : (
          <>
            <ul className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
              {data.data.map((course) => (
                <li key={course.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="w-full shrink-0 overflow-hidden rounded-lg sm:w-44">
                    <CourseCover course={course} size="text-3xl" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={course.status} />
                      <LevelBadge level={course.level} />
                      <span className="text-xs text-muted">{course.category?.name}</span>
                    </div>
                    <h2 className="mt-2 truncate text-lg font-bold" title={course.title}>
                      {course.title}
                    </h2>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                      <span>{plural(course.lessons_count, 'leçon', 'leçons')}</span>
                      <span>{plural(course.students_count, 'inscrit', 'inscrits')}</span>
                      <span>{course.average_rating !== null ? `${formatRating(course.average_rating)} / 5 (${course.reviews_count} avis)` : 'Pas d’avis'}</span>
                    </p>
                    {course.status === 'rejected' && (
                      <p className="mt-2 line-clamp-2 text-sm text-danger">
                        <span className="font-semibold">Motif du refus :</span> {course.rejection_reason}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link to={`/instructor/courses/${course.id}/edit`} className="btn btn-secondary btn-sm">
                      <Icon name="pencil" className="size-3.5" /> Modifier
                    </Link>
                    <Link to={`/instructor/courses/${course.id}/students`} className="btn btn-secondary btn-sm">
                      <Icon name="users" className="size-3.5" /> Inscrits
                    </Link>
                    <Link to={`/courses/${course.slug}`} className="btn btn-ghost btn-sm px-2" aria-label={`Aperçu de ${course.title}`}>
                      <Icon name="eye" className="size-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setToDelete(course)}
                      className="btn btn-ghost btn-sm px-2 text-danger hover:bg-danger-soft hover:text-danger"
                      aria-label={`Supprimer ${course.title}`}
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination meta={data.meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette formation ?"
        message={
          toDelete
            ? `« ${toDelete.title} » sera définitivement supprimée, avec ses leçons, ses inscriptions et ses avis.`
            : ''
        }
        confirmLabel="Supprimer définitivement"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
