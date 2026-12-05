import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api, { TOKEN_KEY } from '../api/axios'
import { AuthContext } from './auth-context'

/**
 * Fournit l'utilisateur connecté et les actions d'authentification à toute l'application.
 * Le token est gardé dans le localStorage : on reste connecté après un rechargement de page.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // "loading" vaut true tant qu'on vérifie le token au démarrage (appel GET /me)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  // Au démarrage : si un token existe, on récupère l'utilisateur correspondant
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return

    api
      .get('/me')
      .then((response) => setUser(response.data.data))
      .catch(() => localStorage.removeItem(TOKEN_KEY)) // token invalide : on l'oublie
      .finally(() => setLoading(false))
  }, [])

  // L'interceptor axios envoie "auth:expired" quand l'API répond 401
  useEffect(() => {
    function handleExpired() {
      setUser(null)
      toast.error('Votre session a expiré. Veuillez vous reconnecter.', { id: 'session-expired' })
    }
    window.addEventListener('auth:expired', handleExpired)
    // Nettoyage : on retire l'écouteur quand le component disparaît
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  // Enregistre le token et l'utilisateur renvoyés par /login ou /register
  function saveSession(data) {
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    return data.user
  }

  async function login(email, password) {
    const response = await api.post('/login', { email, password })
    return saveSession(response.data.data)
  }

  async function register(form) {
    const response = await api.post('/register', form)
    return saveSession(response.data.data)
  }

  async function logout() {
    try {
      await api.post('/logout') // supprime le token côté serveur
    } catch {
      // Même si l'appel échoue (serveur arrêté...), on déconnecte côté navigateur
    }
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  // Valeurs accessibles avec useAuth()
  const value = { user, loading, login, register, logout, setUser }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
