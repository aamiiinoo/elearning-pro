import { Link } from 'react-router'
import Icon from '../../components/Icon'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ROLES, homePathFor } from '../../utils/format'

/**
 * Page 403 : l'utilisateur est connecté mais son rôle ne lui donne pas accès à cette page
 * (ex. un étudiant qui tape /admin). Affichée par ProtectedRoute.
 */
export default function ForbiddenPage() {
  useDocumentTitle('Accès refusé')
  const { user } = useAuth()

  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <Icon name="shield-alert" className="size-8" />
      </span>
      <p className="mt-6 text-sm font-bold tracking-widest text-danger">ERREUR 403</p>
      <h1 className="mt-2 text-2xl font-bold">Accès refusé</h1>
      <p className="mt-2 max-w-md text-muted">
        Cette page est réservée à un autre type de compte. Vous êtes connecté en tant que{' '}
        <span className="font-semibold text-foreground">{ROLES[user?.role] ?? 'visiteur'}</span>.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={homePathFor(user)} className="btn btn-primary">
          <Icon name="arrow-left" className="size-4" /> Retour à mon espace
        </Link>
        <Link to="/courses" className="btn btn-secondary">
          Voir le catalogue
        </Link>
      </div>
    </div>
  )
}
