import { Link } from 'react-router'
import Icon from '../../components/Icon'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Page 404 : affichée pour toute URL inconnue. */
export default function NotFoundPage() {
  useDocumentTitle('Page introuvable')
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
      <p className="mt-2 max-w-md text-muted">
        La page que vous cherchez n’existe pas ou a été déplacée. Vérifiez l’adresse ou revenez à l’accueil.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">
          <Icon name="arrow-left" className="size-4" /> Retour à l’accueil
        </Link>
        <Link to="/courses" className="btn btn-secondary">
          Voir le catalogue
        </Link>
      </div>
    </div>
  )
}
