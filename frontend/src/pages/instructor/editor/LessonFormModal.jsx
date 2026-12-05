import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../api/axios'
import { Spinner } from '../../../components/Feedback'
import { Modal } from '../../../components/Modal'
import { getErrorMessage, getFieldErrors } from '../../../utils/format'

/**
 * Formulaire d'une leçon dans une fenêtre modale.
 * - lesson = null : ajout (POST), la leçon est placée à la fin du programme
 * - lesson = {...} : modification (PUT)
 */
export default function LessonFormModal({ open, courseId, lesson, onClose, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} title={lesson ? 'Modifier la leçon' : 'Nouvelle leçon'}>
      {/* key : le formulaire repart de zéro à chaque ouverture */}
      {open && <LessonForm key={lesson?.id ?? 'new'} courseId={courseId} lesson={lesson} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  )
}

function LessonForm({ courseId, lesson, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: lesson?.title ?? '',
    content: lesson?.content ?? '',
    video_url: lesson?.video_url ?? '',
    duration_minutes: lesson?.duration_minutes ?? '',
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

    // Champs facultatifs vides -> null (l'API attend null et pas une chaîne vide)
    const payload = {
      ...form,
      video_url: form.video_url.trim() || null,
      duration_minutes: form.duration_minutes === '' ? null : Number(form.duration_minutes),
    }

    try {
      const url = `/instructor/courses/${courseId}/lessons`
      const response = lesson ? await api.put(`${url}/${lesson.id}`, payload) : await api.post(url, payload)
      toast.success(response.data.message)
      onSaved()
    } catch (error) {
      setErrors(getFieldErrors(error))
      if (error.response?.status !== 422) toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  function fieldError(name) {
    return errors[name] ? (
      <p id={`lesson-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="lesson-title" className="label">
          Titre <span className="text-danger">*</span>
        </label>
        <input
          id="lesson-title"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          className={`input ${errors.title ? 'input-error' : ''}`}
          aria-describedby={errors.title ? 'lesson-title-error' : undefined}
          autoFocus
        />
        {fieldError('title')}
      </div>

      <div>
        <label htmlFor="lesson-content" className="label">
          Contenu <span className="text-danger">*</span>
        </label>
        <textarea
          id="lesson-content"
          rows={9}
          value={form.content}
          onChange={(event) => updateField('content', event.target.value)}
          placeholder="Le texte de la leçon. Laissez une ligne vide entre deux paragraphes."
          className={`input ${errors.content ? 'input-error' : ''}`}
          aria-describedby={errors.content ? 'lesson-content-error' : undefined}
        />
        {fieldError('content')}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="lesson-video" className="label">
            Vidéo YouTube <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <input
            id="lesson-video"
            type="url"
            value={form.video_url}
            onChange={(event) => updateField('video_url', event.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className={`input ${errors.video_url ? 'input-error' : ''}`}
            aria-describedby={errors.video_url ? 'lesson-video_url-error' : undefined}
          />
          {fieldError('video_url')}
        </div>
        <div>
          <label htmlFor="lesson-duration" className="label">
            Durée (min)
          </label>
          <input
            id="lesson-duration"
            type="number"
            min={1}
            max={600}
            value={form.duration_minutes}
            onChange={(event) => updateField('duration_minutes', event.target.value)}
            className={`input ${errors.duration_minutes ? 'input-error' : ''}`}
            aria-describedby={errors.duration_minutes ? 'lesson-duration_minutes-error' : undefined}
          />
          {fieldError('duration_minutes')}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className="btn btn-secondary" disabled={saving}>
          Annuler
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving && <Spinner />}
          {lesson ? 'Enregistrer' : 'Ajouter la leçon'}
        </button>
      </div>
    </form>
  )
}
