import { useEffect } from 'react'

/**
 * Change le titre de l'onglet du navigateur : useDocumentTitle('Catalogue') -> « Catalogue · E-Learning Pro ».
 * Un titre par page aide à se repérer entre plusieurs onglets et aux lecteurs d'écran (accessibilité).
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · E-Learning Pro` : 'E-Learning Pro'
  }, [title])
}
