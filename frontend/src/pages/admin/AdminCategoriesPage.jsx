import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { EmptyState, ErrorState, PageLoader, Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import { ConfirmDialog } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import { useApi } from '../../hooks/useApi'
import { getErrorMessage, getFieldErrors } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Gestion des catégories : ajout, renommage et suppression (si elle ne contient aucune formation). */
export default function AdminCategoriesPage() {
  useDocumentTitle('Catégories')
  const { data, loading, error, reload } = useApi('/admin/categories')
  const [name, setName] = useState('') // champ « nouvelle catégorie »
  const [formError, setFormError] = useState('')
  const [editing, setEditing] = useState(null) // { id, name } en cours de modification
  const [editError, setEditError] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleCreate(event) {
    event.preventDefault()
    setBusy(true)
    setFormError('')
    try {
      const response = await api.post('/admin/categories', { name })
      toast.success(response.data.message)
      setName('')
      reload()
    } catch (err) {
      setFormError(getFieldErrors(err).name ?? getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleUpdate(event) {
    event.preventDefault()
    setBusy(true)
    setEditError('')
    try {
      const response = await api.put(`/admin/categories/${editing.id}`, { name: editing.name })
      toast.success(response.data.message)
      setEditing(null)
      reload()
    } catch (err) {
      setEditError(getFieldErrors(err).name ?? getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      const response = await api.delete(`/admin/categories/${toDelete.id}`)
      toast.success(response.data.message)
      setToDelete(null)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading && !data) return <PageLoader />

  return (
    <div className="container-page max-w-3xl py-10">
      <PageHeader title="Catégories" description="Les catégories permettent de classer les formations du catalogue." />

      {/* Ajout */}
      <form onSubmit={handleCreate} className="card mt-8 p-5" noValidate>
        <label htmlFor="new-category" className="label">
          Nouvelle catégorie
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="new-category"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Cybersécurité"
            className={`input flex-1 ${formError ? 'input-error' : ''}`}
            aria-describedby={formError ? 'new-category-error' : undefined}
          />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            <Icon name="plus" className="size-4" /> Ajouter
          </button>
        </div>
        {formError && (
          <p id="new-category-error" className="field-error">
            {formError}
          </p>
        )}
      </form>

      <div className="mt-6">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : data.data.length === 0 ? (
          <EmptyState icon="tag" title="Aucune catégorie" description="Ajoutez une première catégorie ci-dessus." />
        ) : (
          <ul className="card divide-y divide-border">
            {data.data.map((category) => (
              <li key={category.id} className="p-4">
                {editing?.id === category.id ? (
                  // Ligne en mode modification
                  <form onSubmit={handleUpdate} className="flex flex-col gap-2 sm:flex-row sm:items-start" noValidate>
                    <div className="flex-1">
                      <label htmlFor={`edit-${category.id}`} className="sr-only">
                        Nouveau nom
                      </label>
                      <input
                        id={`edit-${category.id}`}
                        value={editing.name}
                        onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                        className={`input ${editError ? 'input-error' : ''}`}
                        autoFocus
                      />
                      {editError && <p className="field-error">{editError}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy && <Spinner />} Enregistrer
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className="btn btn-secondary">
                        Annuler
                      </button>
                    </div>
                  </form>
                ) : (
                  // Ligne normale
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Icon name="tag" className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{category.name}</p>
                      <p className="text-xs text-muted">
                        /{category.slug} · {category.courses_count} formation(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing({ id: category.id, name: category.name })
                        setEditError('')
                      }}
                      className="btn btn-ghost btn-sm px-2"
                      aria-label={`Renommer ${category.name}`}
                    >
                      <Icon name="pencil" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setToDelete(category)}
                      disabled={category.courses_count > 0}
                      title={category.courses_count > 0 ? 'Impossible : cette catégorie contient des formations' : undefined}
                      className="btn btn-ghost btn-sm px-2 text-danger hover:bg-danger-soft hover:text-danger"
                      aria-label={`Supprimer ${category.name}`}
                    >
                      <Icon name="trash" className="size-4" />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-muted">
          Une catégorie qui contient des formations ne peut pas être supprimée : déplacez d’abord ses formations.
        </p>
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette catégorie ?"
        message={toDelete ? `La catégorie « ${toDelete.name} » sera supprimée.` : ''}
        confirmLabel="Supprimer"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
