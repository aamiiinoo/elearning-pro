import axios from 'axios'

// Clé utilisée pour ranger le token dans le localStorage du navigateur
export const TOKEN_KEY = 'elearning_token'

// Une seule instance axios pour toute l'application : l'URL de base vient du fichier .env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json', // Laravel renvoie alors toujours du JSON (même pour les erreurs)
  },
})

// Interceptor de requête : ajoute "Authorization: Bearer <token>" si l'utilisateur est connecté
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor de réponse : gère les 401 (token expiré, supprimé ou compte désactivé)
api.interceptors.response.use(
  (response) => response, // succès : on ne change rien
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      // On prévient l'AuthContext (qui écoute cet événement) pour vider l'utilisateur connecté
      window.dispatchEvent(new Event('auth:expired'))
    }
    // On relance l'erreur pour que la page puisse afficher son propre message
    return Promise.reject(error)
  },
)

export default api
