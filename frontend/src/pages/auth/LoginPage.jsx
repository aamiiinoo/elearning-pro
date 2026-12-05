import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PasswordInput from '../../components/PasswordInput'
import { useAuth } from '../../context/useAuth'
import { getErrorMessage, getFieldErrors, homePathFor } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

// Comptes créés par les seeders (mot de passe : "password") — pratique pour la démonstration
const DEMO_ACCOUNTS = [
  { label: 'Administrateur', email: 'admin@elearning.test' },
  { label: 'Formateur', email: 'formateur@elearning.test' },
  { label: 'Étudiant', email: 'etudiant@elearning.test' },
]

export default function LoginPage() {
  useDocumentTitle('Connexion')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({}) // erreurs par champ (422)
  const [alert, setAlert] = useState('') // erreur générale (compte désactivé, trop de tentatives...)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setAlert('')

    try {
      const user = await login(email, password)
      toast.success(`Bonjour ${user.name} !`)
      // Retour à la page demandée avant la connexion, sinon l'accueil du rôle
      navigate(location.state?.from ?? homePathFor(user), { replace: true })
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(getFieldErrors(error))
      } else {
        setAlert(getErrorMessage(error)) // 403 compte désactivé, 429 trop de tentatives...
      }
    } finally {
      setSubmitting(false)
    }
  }

  function fillDemo(account) {
    setEmail(account.email)
    setPassword('password')
    setErrors({})
    setAlert('')
  }

  return (
    <div className="container-page flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Connexion</h1>
          <p className="mt-2 text-muted">Heureux de vous revoir ! Connectez-vous pour continuer.</p>
        </div>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6 sm:p-8" noValidate>
          {alert && (
            <div className="flex gap-2 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">
              <Icon name="alert-circle" className="mt-0.5 size-4 shrink-0" />
              {alert}
            </div>
          )}

          <div>
            <label htmlFor="email" className="label">
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`input ${errors.email ? 'input-error' : ''}`}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              required
            />
            {errors.email && (
              <p id="email-error" className="field-error">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="label">
              Mot de passe
            </label>
            <PasswordInput id="password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} required />
            {errors.password && (
              <p id="password-error" className="field-error">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting}>
            {submitting && <Spinner />}
            Se connecter
          </button>

          <p className="text-center text-sm text-muted">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              Créer un compte
            </Link>
          </p>
        </form>

        {/* Comptes de démonstration : affichés seulement en développement (npm run dev),
            jamais dans la version de production (npm run build) */}
        {import.meta.env.DEV && (
        <div className="mt-6 rounded-xl border border-dashed border-primary/40 bg-white/60 p-5">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Icon name="user-check" className="size-4 text-primary" /> Comptes de démonstration
          </p>
          <p className="mt-1 text-xs text-muted">Cliquez pour remplir le formulaire (mot de passe : password).</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((account) => (
              <button key={account.email} type="button" onClick={() => fillDemo(account)} className="btn btn-secondary btn-sm">
                {account.label}
              </button>
            ))}
          </div>
        </div>
        )}
      </div>
    </div>
  )
}
