import ErrorScreen from '../../components/ErrorScreen'
import { useAuth } from '../../context/useAuth'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { ROLES, homePathFor } from '../../utils/format'

/**
 * Page 403 : l'utilisateur est connecté mais son rôle ne lui donne pas accès à cette page
 * (ex. un étudiant qui tape /admin). Affichée par ProtectedRoute, à l'intérieur de l'espace connecté.
 */
export default function ForbiddenPage() {
  useDocumentTitle('Accès refusé')
  const { user } = useAuth()

  return (
    <ErrorScreen
      code="403"
      title="Accès refusé"
      actionTo={homePathFor(user)}
      actionLabel="Retour à mon espace"
      // Dans l'espace connecté, l'écran est un grand bloc arrondi (avec une marge) à côté de la barre latérale
      className="m-4 min-h-[calc(100dvh-2rem)] rounded-[2.5rem] sm:m-6 sm:min-h-[calc(100dvh-3rem)]"
    >
      Cette page est réservée à un autre type de compte. Vous êtes connecté en tant que{' '}
      <span className="font-semibold text-foreground">{ROLES[user?.role] ?? 'visiteur'}</span>.
    </ErrorScreen>
  )
}
