import { useCallback, useEffect, useState } from 'react'
import api from '../api/axios'
import { getErrorMessage } from '../utils/format'

/**
 * Custom hook qui charge des données depuis l'API.
 *
 *   const { data, loading, error, reload } = useApi('/courses', { page: 2 })
 *
 * - data    : le corps JSON de la réponse (ex. { data: [...], meta: {...} })
 * - loading : true pendant le chargement
 * - error   : { message, status } si la requête a échoué, sinon null
 * - reload  : relance la requête (bouton « Réessayer », après une modification...)
 * - setData : modifie les données localement (sans recharger)
 * Si url vaut null, aucune requête n'est envoyée.
 */
export function useApi(url, params) {
  const [reloadKey, setReloadKey] = useState(0)

  // On transforme les paramètres en texte pour que useEffect détecte un vrai changement
  const paramsKey = JSON.stringify(params ?? {})
  // "Clé" de la requête actuelle : elle change dès que l'URL, les paramètres ou reloadKey changent
  const requestKey = `${url}|${paramsKey}|${reloadKey}`

  // Dernier résultat reçu, avec la clé de la requête qui l'a produit
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    if (!url) return

    // "ignore" évite d'afficher une ancienne réponse si une nouvelle requête est partie entre-temps
    let ignore = false

    api
      .get(url, { params: JSON.parse(paramsKey) })
      .then((response) => {
        if (!ignore) setResult({ key: requestKey, data: response.data, error: null })
      })
      .catch((error) => {
        if (!ignore) {
          setResult({
            key: requestKey,
            data: null,
            error: { message: getErrorMessage(error), status: error.response?.status },
          })
        }
      })

    return () => {
      ignore = true
    }
  }, [url, paramsKey, requestKey])

  // Chargement en cours = le dernier résultat ne correspond pas encore à la requête actuelle.
  // (Calculé pendant le rendu : pas besoin d'un state "loading" de plus.)
  const loading = Boolean(url) && result.key !== requestKey

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const setData = useCallback((updater) => {
    setResult((previous) => ({
      ...previous,
      data: typeof updater === 'function' ? updater(previous.data) : updater,
    }))
  }, [])

  return {
    data: result.data, // pendant un rechargement, on garde les anciennes données affichées
    loading,
    error: loading ? null : result.error,
    reload,
    setData,
  }
}
