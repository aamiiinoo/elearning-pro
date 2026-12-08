import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../api/axios'
import { Spinner } from '../../../components/Feedback'
import Icon from '../../../components/Icon'
import { Modal } from '../../../components/Modal'
import { getErrorMessage, getFieldErrors } from '../../../utils/format'

const MAX_PDF_SIZE = 10 * 1024 * 1024 // 10 Mo, comme la règle de validation de l'API

/**
 * Formulaire d'une leçon dans une fenêtre modale.
 * - lesson = null : ajout (POST), la leçon est placée à la fin du programme
 * - lesson = {...} : modification (PUT)
 * Supports facultatifs : un lien YouTube et/ou un fichier PDF.
 */
export default function LessonFormModal({ open, courseId, lesson, onClose, onSaved }) {
  return (
    <Modal open={open} onClose={onClose} size="lg" title={lesson ? 'Modifier la leçon' : 'Nouvelle leçon'}>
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
  const [pdfFile, setPdfFile] = useState(null) // nouveau PDF choisi (pas encore envoyé)
  const [removePdf, setRemovePdf] = useState(false) // true = retirer le PDF actuel à l'enregistrement
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  // Le PDF déjà enregistré pour cette leçon (s'il n'est pas marqué pour être retiré)
  const currentPdf = lesson?.has_pdf && !removePdf ? lesson.pdf_name : null

  function updateField(name, value) {
    setForm({ ...form, [name]: value })
  }

  function handlePdfChange(event) {
    const chosen = event.target.files[0]
    event.target.value = '' // permet de re-choisir le même fichier plus tard
    if (!chosen) return

    // Vérifications côté navigateur (l'API vérifie aussi, c'est la vraie sécurité)
    if (chosen.type !== 'application/pdf') {
      setErrors({ ...errors, pdf: 'Format non accepté : choisissez un fichier PDF.' })
      return
    }
    if (chosen.size > MAX_PDF_SIZE) {
      setErrors({ ...errors, pdf: 'Fichier trop lourd : 10 Mo maximum.' })
      return
    }

    setErrors({ ...errors, pdf: undefined })
    setPdfFile(chosen)
  }

  /** Envoie (ou retire) le PDF une fois la leçon enregistrée. Renvoie le message de l'API ou null. */
  async function savePdf(lessonId) {
    const url = `/instructor/courses/${courseId}/lessons/${lessonId}/pdf`

    if (pdfFile) {
      // FormData : format nécessaire pour envoyer un fichier (multipart/form-data)
      const formData = new FormData()
      formData.append('pdf', pdfFile)
      const response = await api.post(url, formData)
      return response.data.message
    }
    if (removePdf && lesson?.has_pdf) {
      const response = await api.delete(url)
      return response.data.message
    }
    return null // rien à faire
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

    // Étape 1 : enregistrer la leçon (titre, contenu, lien YouTube, durée)
    let savedLesson
    try {
      const url = `/instructor/courses/${courseId}/lessons`
      const response = lesson ? await api.put(`${url}/${lesson.id}`, payload) : await api.post(url, payload)
      savedLesson = response.data.data
      toast.success(response.data.message)
    } catch (error) {
      setErrors(getFieldErrors(error))
      if (error.response?.status !== 422) toast.error(getErrorMessage(error))
      setSaving(false)
      return
    }

    // Étape 2 : le PDF (il faut l'identifiant de la leçon, d'où l'envoi après l'étape 1)
    try {
      const pdfMessage = await savePdf(savedLesson.id)
      if (pdfMessage) toast.success(pdfMessage)
    } catch (error) {
      // La leçon est enregistrée : on prévient seulement que le PDF n'a pas suivi
      const reason = getFieldErrors(error).pdf ?? getErrorMessage(error)
      toast.error(`Le fichier PDF n’a pas été enregistré : ${reason}`, { duration: 6000 })
    }

    setSaving(false)
    onSaved()
  }

  function fieldError(name) {
    return errors[name] ? (
      <p id={`lesson-${name}-error`} className="field-error" role={name === 'pdf' ? 'alert' : undefined}>
        {errors[name]}
      </p>
    ) : null
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-3">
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

      <div>
        <label htmlFor="lesson-content" className="label">
          Contenu <span className="text-danger">*</span>
        </label>
        <textarea
          id="lesson-content"
          rows={7}
          value={form.content}
          onChange={(event) => updateField('content', event.target.value)}
          placeholder="Le texte de la leçon. Laissez une ligne vide entre deux paragraphes."
          className={`input ${errors.content ? 'input-error' : ''}`}
          aria-describedby={errors.content ? 'lesson-content-error' : undefined}
        />
        {fieldError('content')}
      </div>

      {/* ---------- Supports : lien YouTube et/ou fichier PDF ---------- */}
      <fieldset className="rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-semibold">
          Supports de la leçon <span className="font-normal text-muted">(facultatifs, l’un, l’autre ou les deux)</span>
        </legend>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Lien YouTube */}
          <div>
            <label htmlFor="lesson-video" className="label flex items-center gap-1.5">
              <Icon name="play-circle" className="size-4 text-danger" /> Lien YouTube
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

          {/* Fichier PDF */}
          <div>
            <p className="label flex items-center gap-1.5">
              <Icon name="file-text" className="size-4 text-primary" /> Fichier PDF
            </p>

            {pdfFile || currentPdf ? (
              // Un PDF est choisi (nouveau) ou déjà enregistré : on l'affiche avec ses actions
              <div className="flex items-center gap-2 rounded-lg border border-border bg-stone-50 px-3 py-2">
                <Icon name="file-text" className="size-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium" title={pdfFile?.name ?? currentPdf}>
                  {pdfFile?.name ?? currentPdf}
                </span>
                {pdfFile && <span className="badge shrink-0 bg-primary-soft text-primary">Nouveau</span>}
                <button
                  type="button"
                  onClick={() => (pdfFile ? setPdfFile(null) : setRemovePdf(true))}
                  className="btn btn-ghost btn-sm shrink-0 px-2 text-danger hover:bg-danger-soft hover:text-danger"
                  aria-label="Retirer le fichier PDF"
                  title="Retirer"
                >
                  <Icon name="x" className="size-4" />
                </button>
              </div>
            ) : (
              // Le vrai <input type="file"> est caché : on clique sur le label stylé comme un bouton
              <label className="btn btn-secondary w-full has-focus-visible:outline-2 has-focus-visible:outline-primary">
                <Icon name="upload" className="size-4" /> Choisir un PDF
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfChange}
                  className="sr-only"
                  aria-describedby={errors.pdf ? 'lesson-pdf-error' : 'lesson-pdf-help'}
                />
              </label>
            )}

            {/* Le PDF actuel a été retiré : possibilité d'annuler avant d'enregistrer */}
            {removePdf && !pdfFile && (
              <p className="mt-1.5 text-xs text-muted">
                Le PDF sera retiré à l’enregistrement.{' '}
                <button type="button" onClick={() => setRemovePdf(false)} className="font-semibold text-primary hover:underline">
                  Annuler
                </button>
              </p>
            )}
            {fieldError('pdf') ?? (
              <p id="lesson-pdf-help" className="mt-1.5 text-xs text-muted">
                PDF uniquement, 10 Mo maximum.
              </p>
            )}
          </div>
        </div>
      </fieldset>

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
