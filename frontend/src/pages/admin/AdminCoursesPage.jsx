import { useState } from 'react'
import { Link } from 'react-router'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { LevelBadge, StatusBadge } from '../../components/Badges'
import CourseCover from '../../components/CourseCover'
import { EmptyState, ErrorState, PageLoader, Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import { ConfirmDialog, Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { useApi } from '../../hooks/useApi'
import { formatDate, getErrorMessage, getFieldErrors, plural } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

const TABS = [
  { value: 'pending', label: 'En attente' },
  { value: 'published', label: 'Publiées' },
  { value: 'rejected', label: 'Refusées' },
  { value: 'draft', label: 'Brouillons' },
  { value: '', label: 'Toutes' },
]

/** Validation des formations : l'admin publie ou refuse (avec un motif) les formations en attente. */
export default function AdminCoursesPage() {
  useDocumentTitle('Validation des formations')
  const [status, setStatus] = useState('pending')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi('/admin/courses', { status, page })

  const [toApprove, setToApprove] = useState(null)
  const [toReject, setToReject] = useState(null)
  const [busy, setBusy] = useState(false)

  function changeTab(value) {
    setStatus(value)
    setPage(1)
  }

  async function handleApprove() {
    setBusy(true)
    try {
      const response = await api.post(`/admin/courses/${toApprove.id}/approve`)
      toast.success(response.data.message)
      setToApprove(null)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-page py-10">
      <PageHeader title="Validation des formations" description="Examinez les formations soumises par les formateurs avant leur publication." />

      {/* Onglets par statut */}
      <div className="mt-8 flex flex-wrap gap-1 border-b border-border" role="tablist" aria-label="Filtrer par statut">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => changeTab(tab.value)}
            className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
              status === tab.value ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            {tab.label}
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
            icon={status === 'pending' ? 'check-circle' : 'inbox'}
            title={status === 'pending' ? 'Aucune formation en attente' : 'Aucune formation'}
            description={status === 'pending' ? 'Tout est à jour : aucune formation n’attend de validation.' : 'Aucune formation ne correspond à ce filtre.'}
          />
        ) : (
          <>
            <ul className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
              {data.data.map((course) => (
                <li key={course.id} className="card flex flex-col gap-4 p-4 md:flex-row md:items-center">
                  <div className="w-full shrink-0 overflow-hidden rounded-lg md:w-40">
                    <CourseCover course={course} size="text-3xl" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={course.status} />
                      <LevelBadge level={course.level} />
                      <span className="text-xs text-muted">{course.category.name}</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold">{course.title}</h2>
                    <p className="mt-1 text-sm text-muted">
                      par {course.instructor.name} · {plural(course.lessons_count, 'leçon', 'leçons')} · modifiée le {formatDate(course.updated_at)}
                    </p>
                    {course.status === 'rejected' && course.rejection_reason && (
                      <p className="mt-2 text-sm text-danger">
                        <span className="font-semibold">Motif : </span>
                        {course.rejection_reason}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Link to={`/courses/${course.slug}`} className="btn btn-secondary btn-sm">
                      <Icon name="eye" className="size-3.5" /> Examiner
                    </Link>
                    {course.status === 'pending' && (
                      <>
                        <button type="button" onClick={() => setToApprove(course)} className="btn btn-primary btn-sm">
                          <Icon name="check" className="size-3.5" /> Publier
                        </button>
                        <button type="button" onClick={() => setToReject(course)} className="btn btn-danger btn-sm">
                          <Icon name="x" className="size-3.5" /> Refuser
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <Pagination meta={data.meta} onPageChange={setPage} />
          </>
        )}
      </div>

      <ConfirmDialog
        open={toApprove !== null}
        title="Publier cette formation ?"
        message={toApprove ? `« ${toApprove.title} » sera visible par tous dans le catalogue.` : ''}
        confirmLabel="Publier"
        loading={busy}
        onConfirm={handleApprove}
        onCancel={() => setToApprove(null)}
      />

      <Modal open={toReject !== null} onClose={() => setToReject(null)} title="Refuser la formation">
        {toReject && (
          <RejectForm
            course={toReject}
            onCancel={() => setToReject(null)}
            onDone={() => {
              setToReject(null)
              reload()
            }}
          />
        )}
      </Modal>
    </div>
  )
}

/** Formulaire du motif de refus (obligatoire : le formateur le verra pour corriger sa formation). */
function RejectForm({ course, onCancel, onDone }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await api.post(`/admin/courses/${course.id}/reject`, { reason })
      toast.success(response.data.message)
      onDone()
    } catch (err) {
      setError(getFieldErrors(err).reason ?? getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-sm text-muted">
        « {course.title} » retournera au formateur avec votre motif. Il pourra la corriger puis la renvoyer.
      </p>
      <label htmlFor="reason" className="label mt-4">
        Motif du refus <span className="text-danger">*</span>
      </label>
      <textarea
        id="reason"
        rows={4}
        maxLength={1000}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        placeholder="Ex. Les leçons 3 et 4 sont trop courtes : ajoutez des exemples concrets."
        className={`input ${error ? 'input-error' : ''}`}
        aria-describedby={error ? 'reason-error' : 'reason-help'}
        autoFocus
      />
      {error ? (
        <p id="reason-error" className="field-error">
          {error}
        </p>
      ) : (
        <p id="reason-help" className="mt-1 text-xs text-muted">
          Entre 10 et 1000 caractères.
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-secondary" disabled={saving}>
          Annuler
        </button>
        <button type="submit" className="btn btn-danger" disabled={saving}>
          {saving && <Spinner />}
          Refuser la formation
        </button>
      </div>
    </form>
  )
}
