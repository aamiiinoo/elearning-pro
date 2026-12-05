import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import { RoleBadge } from '../../components/Badges'
import { ConfirmDialog, Modal } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { ROLES, formatDate, getErrorMessage, initials } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Gestion des utilisateurs : filtre par rôle/statut, changement de rôle, activation, suppression. */
export default function AdminUsersPage() {
  useDocumentTitle('Utilisateurs')
  const { user: me } = useAuth()
  const [filters, setFilters] = useState({ role: '', status: '', q: '' })
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi('/admin/users', { ...filters, page })

  // Action en attente de confirmation : { type: 'toggle' | 'delete', user }
  const [pending, setPending] = useState(null)
  const [busy, setBusy] = useState(false)
  const [viewing, setViewing] = useState(null) // utilisateur affiché dans la fiche détaillée

  function updateFilter(name, value) {
    setFilters({ ...filters, [name]: value })
    setPage(1)
  }

  function handleSearch(event) {
    event.preventDefault()
    updateFilter('q', new FormData(event.target).get('q').trim())
  }

  /** PUT /admin/users/{id} avec { role } ou { is_active } */
  async function updateUser(user, changes) {
    setBusy(true)
    try {
      const response = await api.put(`/admin/users/${user.id}`, changes)
      toast.success(response.data.message)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
      reload() // remet l'affichage à jour (ex. le rôle n'a pas changé)
    } finally {
      setBusy(false)
      setPending(null)
    }
  }

  async function deleteUser(user) {
    setBusy(true)
    try {
      const response = await api.delete(`/admin/users/${user.id}`)
      toast.success(response.data.message)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusy(false)
      setPending(null)
    }
  }

  // Texte de la fenêtre de confirmation selon l'action
  let confirm = null
  if (pending?.type === 'delete') {
    confirm = {
      title: 'Supprimer ce compte ?',
      message: `Le compte de ${pending.user.name} sera définitivement supprimé, avec ses inscriptions, ses avis${
        pending.user.role === 'instructor' ? ' et ses formations' : ''
      }.`,
      label: 'Supprimer',
      danger: true,
      action: () => deleteUser(pending.user),
    }
  } else if (pending?.type === 'toggle') {
    const deactivate = pending.user.is_active
    confirm = {
      title: deactivate ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?',
      message: deactivate
        ? `${pending.user.name} sera déconnecté immédiatement et ne pourra plus se connecter.`
        : `${pending.user.name} pourra de nouveau se connecter.`,
      label: deactivate ? 'Désactiver' : 'Réactiver',
      danger: deactivate,
      action: () => updateUser(pending.user, { is_active: !pending.user.is_active }),
    }
  }

  return (
    <div className="container-page py-10">
      <PageHeader title="Utilisateurs" description="Gérez les comptes, les rôles et les accès." />

      {/* Filtres */}
      <div className="card mt-8 grid gap-4 p-4 md:grid-cols-4">
        <form onSubmit={handleSearch} className="md:col-span-2" role="search">
          <label htmlFor="user-search" className="label">
            Rechercher
          </label>
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input id="user-search" name="q" type="search" placeholder="Nom ou e-mail, puis Entrée" className="input pl-9" />
          </div>
        </form>
        <div>
          <label htmlFor="role-filter" className="label">
            Rôle
          </label>
          <select id="role-filter" value={filters.role} onChange={(event) => updateFilter('role', event.target.value)} className="input">
            <option value="">Tous les rôles</option>
            {Object.entries(ROLES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status-filter" className="label">
            Statut
          </label>
          <select id="status-filter" value={filters.status} onChange={(event) => updateFilter('status', event.target.value)} className="input">
            <option value="">Tous</option>
            <option value="active">Actifs</option>
            <option value="inactive">Désactivés</option>
          </select>
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <PageLoader />
        ) : data.data.length === 0 ? (
          <EmptyState icon="users" title="Aucun utilisateur trouvé" description="Modifiez la recherche ou les filtres." />
        ) : (
          <>
            <div className={`card overflow-x-auto transition-opacity ${loading ? 'opacity-60' : ''}`}>
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-muted uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3">Utilisateur</th>
                    <th scope="col" className="px-5 py-3">Rôle</th>
                    <th scope="col" className="px-5 py-3">Statut</th>
                    <th scope="col" className="px-5 py-3">Activité</th>
                    {/* Colonne masquée sur les écrans moyens (la date reste visible dans la fiche) */}
                    <th scope="col" className="hidden px-5 py-3 xl:table-cell">Inscrit le</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.data.map((user) => {
                    const isMe = user.id === me.id // l'admin ne peut pas se modifier lui-même
                    return (
                      <tr key={user.id} className={user.is_active ? '' : 'bg-slate-50/70'}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                              {initials(user.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {user.name} {isMe && <span className="text-xs font-normal text-muted">(vous)</span>}
                              </p>
                              <p className="truncate text-xs text-muted">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <label htmlFor={`role-${user.id}`} className="sr-only">
                            Rôle de {user.name}
                          </label>
                          <select
                            id={`role-${user.id}`}
                            value={user.role}
                            disabled={isMe || busy}
                            onChange={(event) => updateUser(user, { role: event.target.value })}
                            className="input w-40 py-1.5"
                          >
                            {Object.entries(ROLES).map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3">
                          {user.is_active ? (
                            <span className="badge bg-success-soft text-success">Actif</span>
                          ) : (
                            <span className="badge bg-danger-soft text-danger">Désactivé</span>
                          )}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap text-muted">
                          {user.role === 'admin' ? '—' : user.role === 'instructor' ? `${user.courses_count} formation(s)` : `${user.enrollments_count} inscription(s)`}
                        </td>
                        <td className="hidden px-5 py-3 whitespace-nowrap text-muted xl:table-cell">{formatDate(user.created_at)}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setViewing(user)}
                              className="btn btn-ghost btn-sm px-2"
                              aria-label={`Voir la fiche de ${user.name}`}
                              title="Voir la fiche"
                            >
                              <Icon name="eye" className="size-4" />
                            </button>
                          {!isMe && (
                            <>
                              <button
                                type="button"
                                onClick={() => setPending({ type: 'toggle', user })}
                                className="btn btn-ghost btn-sm whitespace-nowrap"
                              >
                                <Icon name={user.is_active ? 'user-x' : 'user-check'} className="size-4" />
                                {user.is_active ? 'Désactiver' : 'Réactiver'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPending({ type: 'delete', user })}
                                className="btn btn-ghost btn-sm px-2 text-danger hover:bg-danger-soft hover:text-danger"
                                aria-label={`Supprimer ${user.name}`}
                              >
                                <Icon name="trash" className="size-4" />
                              </button>
                            </>
                          )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination meta={data.meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Fiche détaillée d'un utilisateur */}
      <Modal open={viewing !== null} onClose={() => setViewing(null)} title="Fiche utilisateur">
        {viewing && <UserDetails user={viewing} />}
      </Modal>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.title}
        message={confirm?.message}
        confirmLabel={confirm?.label}
        danger={confirm?.danger}
        loading={busy}
        onConfirm={() => confirm.action()}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}

/** Contenu de la fiche : identité, rôle, statut et activité de l'utilisateur. */
function UserDetails({ user }) {
  // Lignes du tableau d'informations : [libellé, valeur]
  const rows = [
    ['Adresse e-mail', user.email],
    ['Rôle', <RoleBadge key="role" role={user.role} />],
    [
      'Statut',
      user.is_active ? (
        <span key="status" className="badge bg-success-soft text-success">Actif</span>
      ) : (
        <span key="status" className="badge bg-danger-soft text-danger">Désactivé</span>
      ),
    ],
    ['Membre depuis le', formatDate(user.created_at)],
    ['Formations créées', user.courses_count],
    ['Inscriptions à des formations', user.enrollments_count],
  ]

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-full bg-ink text-lg font-bold text-white">
          {initials(user.name)}
        </span>
        <div>
          <p className="text-lg font-bold">{user.name}</p>
          <p className="text-sm text-muted">Compte n° {user.id}</p>
        </div>
      </div>
      <dl className="mt-6 divide-y divide-border rounded-lg border border-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <dt className="text-muted">{label}</dt>
            <dd className="text-right font-medium break-all">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
