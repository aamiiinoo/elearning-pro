import { Navigate, Outlet } from 'react-router'
import { PageLoader } from '../components/Feedback'
import { useAuth } from '../context/useAuth'
import { homePathFor } from '../utils/format'

/** Pages réservées aux visiteurs (connexion, inscription) : un utilisateur connecté est redirigé. */
export default function GuestRoute() {
  const { user, loading } = useAuth()

  if (loading) return <PageLoader />
  if (user) return <Navigate to={homePathFor(user)} replace />

  return <Outlet />
}
