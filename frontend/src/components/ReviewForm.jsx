import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { getErrorMessage, getFieldErrors } from '../utils/format'
import { Spinner } from './Feedback'
import Icon from './Icon'
import { ConfirmDialog } from './Modal'
import { RatingInput, Stars } from './StarRating'

/**
 * Avis de l'étudiant inscrit sur une formation.
 * - pas encore d'avis : formulaire de création (POST /courses/{id}/reviews)
 * - avis existant     : affichage + boutons Modifier (PUT /reviews/{id}) et Supprimer (DELETE)
 * onChange() est appelé après chaque modification pour recharger la page (note moyenne, liste).
 */
export default function ReviewForm({ courseId, myReview, onChange }) {
  const [editing, setEditing] = useState(!myReview)
  const [rating, setRating] = useState(myReview?.rating ?? 0)
  const [comment, setComment] = useState(myReview?.comment ?? '')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (rating === 0) {
      setErrors({ rating: 'Choisissez une note entre 1 et 5 étoiles.' })
      return
    }

    setSaving(true)
    setErrors({})
    try {
      const payload = { rating, comment: comment.trim() || null }
      const response = myReview
        ? await api.put(`/reviews/${myReview.id}`, payload)
        : await api.post(`/courses/${courseId}/reviews`, payload)
      toast.success(response.data.message)
      setEditing(false)
      onChange()
    } catch (error) {
      setErrors(getFieldErrors(error))
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      const response = await api.delete(`/reviews/${myReview.id}`)
      toast.success(response.data.message)
      setConfirmDelete(false)
      setRating(0)
      setComment('')
      setEditing(true)
      onChange()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  // Avis déjà publié, affiché en lecture
  if (myReview && !editing) {
    return (
      <div className="card border-primary/30 bg-primary-soft/40 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-bold">Votre avis</h3>
            <Stars rating={myReview.rating} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
              <Icon name="pencil" className="size-3.5" /> Modifier
            </button>
            <button type="button" onClick={() => setConfirmDelete(true)} className="btn btn-ghost btn-sm text-danger hover:bg-danger-soft hover:text-danger">
              <Icon name="trash" className="size-3.5" /> Supprimer
            </button>
          </div>
        </div>
        {myReview.comment && <p className="mt-3 text-sm whitespace-pre-line">{myReview.comment}</p>}

        <ConfirmDialog
          open={confirmDelete}
          title="Supprimer votre avis ?"
          message="Votre note et votre commentaire seront définitivement supprimés."
          confirmLabel="Supprimer"
          danger
          loading={saving}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      </div>
    )
  }

  // Formulaire (création ou modification)
  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-5" noValidate>
      <h3 className="font-bold">{myReview ? 'Modifier votre avis' : 'Donnez votre avis sur cette formation'}</h3>

      <div>
        <RatingInput value={rating} onChange={setRating} />
        {errors.rating && <p className="field-error">{errors.rating}</p>}
      </div>

      <div>
        <label htmlFor="comment" className="label">
          Commentaire <span className="font-normal text-muted">(facultatif)</span>
        </label>
        <textarea
          id="comment"
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Qu’avez-vous pensé du contenu, des explications, des exemples ?"
          className={`input ${errors.comment ? 'input-error' : ''}`}
          aria-describedby="comment-help"
        />
        <p id="comment-help" className="mt-1 text-xs text-muted">
          {comment.length} / 1000 caractères
        </p>
        {errors.comment && <p className="field-error">{errors.comment}</p>}
      </div>

      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving && <Spinner />}
          {myReview ? 'Enregistrer' : 'Publier mon avis'}
        </button>
        {myReview && (
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)} disabled={saving}>
            Annuler
          </button>
        )}
      </div>
    </form>
  )
}
