import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'
import { homePathFor } from '../utils/format'
import { PageLoader } from './Feedback'

/**
 * Protège un groupe de routes.
 * - pas connecté          -> redirection vers /login (on retient la page demandée)
 * - mauvais rôle          -> redirection vers la page d'accueil de son rôle
 * - roles non précisé     -> il suffit d'être connecté
 *
 * Exemple dans App.jsx : <Route element={<ProtectedRoute roles={['admin']} />}> ... </Route>
 * (La vraie sécurité reste côté API : ce component sert seulement à guider l'utilisateur.)
 */
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user)} replace />
  }

  // <Outlet /> affiche la route enfant demandée
  return <Outlet />
}
