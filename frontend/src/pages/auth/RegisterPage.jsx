import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PasswordInput from '../../components/PasswordInput'
import { useAuth } from '../../context/useAuth'
import { getErrorMessage, getFieldErrors, homePathFor } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

// Les deux rôles proposés à l'inscription (l'admin vient uniquement des seeders)
const ROLE_CHOICES = [
  { value: 'student', icon: 'graduation-cap', title: 'Étudiant', text: 'Je veux suivre des formations.' },
  { value: 'instructor', icon: 'presentation', title: 'Formateur', text: 'Je veux créer et publier des formations.' },
]

export default function RegisterPage() {
  useDocumentTitle('Créer un compte')
  const { register } = useAuth()
  const navigate = useNavigate()

  // Un seul objet pour tous les champs du formulaire
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'student',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Met à jour un champ : updateField('email', 'sara@...')
  function updateField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    try {
      const user = await register(form)
      toast.success('Bienvenue sur E-Learning Pro !')
      navigate(user.role === 'instructor' ? homePathFor(user) : '/courses', { replace: true })
    } catch (error) {
      setErrors(getFieldErrors(error))
      if (error.response?.status !== 422) toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  // Affiche un champ texte avec son label et son erreur.
  // On l'appelle comme une fonction : renderField({...}) et pas <Field />, sinon React
  // recréerait le champ à chaque frappe et le curseur sortirait du champ.
  function renderField({ name, label, type = 'text', autoComplete }) {
    return (
      <div>
        <label htmlFor={name} className="label">
          {label}
        </label>
        <input
          id={name}
          type={type}
          autoComplete={autoComplete}
          value={form[name]}
          onChange={(event) => updateField(name, event.target.value)}
          className={`input ${errors[name] ? 'input-error' : ''}`}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
          required
        />
        {errors[name] && (
          <p id={`${name}-error`} className="field-error">
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="container-page flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Créer un compte</h1>
          <p className="mt-2 text-muted">C’est gratuit et cela prend moins d’une minute.</p>
        </div>

        <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-6 sm:p-8" noValidate>
          {/* Choix du rôle : deux "cartes" radio */}
          <fieldset>
            <legend className="label">Je m’inscris en tant que</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ROLE_CHOICES.map((choice) => (
                <label
                  key={choice.value}
                  className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-primary ${
                    form.role === choice.value ? 'border-primary bg-primary-soft/50' : 'border-border hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={choice.value}
                    checked={form.role === choice.value}
                    onChange={() => updateField('role', choice.value)}
                    className="sr-only"
                  />
                  <Icon name={choice.icon} className={`size-6 shrink-0 ${form.role === choice.value ? 'text-primary' : 'text-muted'}`} />
                  <span>
                    <span className="block font-semibold">{choice.title}</span>
                    <span className="block text-sm text-muted">{choice.text}</span>
                  </span>
                </label>
              ))}
            </div>
            {errors.role && <p className="field-error">{errors.role}</p>}
          </fieldset>

          {renderField({ name: 'name', label: 'Nom complet', autoComplete: 'name' })}
          {renderField({ name: 'email', label: 'Adresse e-mail', type: 'email', autoComplete: 'email' })}

          <div>
            <label htmlFor="password" className="label">
              Mot de passe
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              error={errors.password}
            />
            {errors.password ? (
              <p id="password-error" className="field-error">
                {errors.password}
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted">8 caractères minimum.</p>
            )}
          </div>

          <div>
            <label htmlFor="password_confirmation" className="label">
              Confirmer le mot de passe
            </label>
            <PasswordInput
              id="password_confirmation"
              autoComplete="new-password"
              value={form.password_confirmation}
              onChange={(event) => updateField('password_confirmation', event.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting}>
            {submitting && <Spinner />}
            Créer mon compte
          </button>

          <p className="text-center text-sm text-muted">
            Déjà inscrit ?{' '}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
