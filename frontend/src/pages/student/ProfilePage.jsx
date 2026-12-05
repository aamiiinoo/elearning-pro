import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { RoleBadge } from '../../components/Badges'
import { Spinner } from '../../components/Feedback'
import PasswordInput from '../../components/PasswordInput'
import { useAuth } from '../../context/useAuth'
import { formatDate, getErrorMessage, getFieldErrors, initials } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Profil de l'utilisateur connecté (tous les rôles) : nom, e-mail, mot de passe. */
export default function ProfilePage() {
  useDocumentTitle('Mon profil')
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function updateField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const response = await api.put('/me', form)
      setUser(response.data.data) // la navbar affiche tout de suite le nouveau nom
      toast.success(response.data.message)
      // On vide les champs de mot de passe après l'enregistrement
      setForm({ ...form, current_password: '', password: '', password_confirmation: '' })
    } catch (error) {
      setErrors(getFieldErrors(error))
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  // Affiche l'erreur d'un champ (si elle existe)
  function fieldError(name) {
    return errors[name] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null
  }

  return (
    <div className="container-page max-w-3xl py-10">
      <h1 className="text-3xl font-bold">Mon profil</h1>

      {/* Carte d'identité */}
      <div className="card mt-8 flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
          {initials(user.name)}
        </span>
        <div>
          <p className="text-lg font-bold">{user.name}</p>
          <p className="text-sm text-muted">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-muted sm:justify-start">
            <RoleBadge role={user.role} /> Membre depuis le {formatDate(user.created_at)}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card mt-6 divide-y divide-border" noValidate>
        {/* Informations */}
        <fieldset className="grid gap-5 p-6 sm:grid-cols-2">
          <legend className="sr-only">Informations personnelles</legend>
          <h2 className="text-lg font-bold sm:col-span-2">Informations personnelles</h2>
          <div>
            <label htmlFor="name" className="label">
              Nom complet
            </label>
            <input
              id="name"
              autoComplete="name"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              className={`input ${errors.name ? 'input-error' : ''}`}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {fieldError('name')}
          </div>
          <div>
            <label htmlFor="email" className="label">
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              className={`input ${errors.email ? 'input-error' : ''}`}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {fieldError('email')}
          </div>
        </fieldset>

        {/* Mot de passe */}
        <fieldset className="grid gap-5 p-6 sm:grid-cols-2">
          <legend className="sr-only">Mot de passe</legend>
          <div className="sm:col-span-2">
            <h2 className="text-lg font-bold">Changer de mot de passe</h2>
            <p className="mt-1 text-sm text-muted">Laissez ces champs vides pour garder votre mot de passe actuel.</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="current_password" className="label">
              Mot de passe actuel
            </label>
            <PasswordInput
              id="current_password"
              value={form.current_password}
              onChange={(event) => updateField('current_password', event.target.value)}
              error={errors.current_password}
            />
            {fieldError('current_password')}
          </div>
          <div>
            <label htmlFor="password" className="label">
              Nouveau mot de passe
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              error={errors.password}
            />
            {fieldError('password')}
          </div>
          <div>
            <label htmlFor="password_confirmation" className="label">
              Confirmer le nouveau mot de passe
            </label>
            <PasswordInput
              id="password_confirmation"
              autoComplete="new-password"
              value={form.password_confirmation}
              onChange={(event) => updateField('password_confirmation', event.target.value)}
            />
          </div>
        </fieldset>

        <div className="flex justify-end p-6">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner />}
            Enregistrer les modifications
          </button>
        </div>
      </form>
    </div>
  )
}
