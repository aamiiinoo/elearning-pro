import ErrorScreen from '../../components/ErrorScreen'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Page 404 : affichée pour toute URL inconnue. */
export default function NotFoundPage() {
  useDocumentTitle('Page introuvable')
  return (
    <ErrorScreen code="404" title="Cette page n’existe pas." actionTo="/" actionLabel="Retour à l’accueil">
      Elle a peut-être été déplacée, ou l’adresse contient une faute de frappe.
    </ErrorScreen>
  )
}
