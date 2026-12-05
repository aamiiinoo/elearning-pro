import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../api/axios'
import CourseCover from '../../../components/CourseCover'
import { Spinner } from '../../../components/Feedback'
import Icon from '../../../components/Icon'
import { getErrorMessage, getFieldErrors } from '../../../utils/format'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024 // 2 Mo, comme la règle de validation de l'API

/** Upload de l'image de couverture avec aperçu avant l'envoi. */
export default function CoverUploader({ course, locked, onUploaded }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null) // adresse temporaire de l'image choisie
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  function handleChange(event) {
    const chosen = event.target.files[0]
    setError('')
    if (!chosen) return

    // Vérifications côté navigateur (l'API vérifie aussi, c'est la vraie sécurité)
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setError('Format non accepté : choisissez une image JPG, PNG ou WebP.')
      return
    }
    if (chosen.size > MAX_SIZE) {
      setError('Image trop lourde : 2 Mo maximum.')
      return
    }

    if (preview) URL.revokeObjectURL(preview) // libère l'ancien aperçu
    setFile(chosen)
    setPreview(URL.createObjectURL(chosen)) // aperçu immédiat, avant l'envoi
  }

  function cancel() {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview(null)
  }

  async function handleUpload() {
    setUploading(true)
    try {
      // FormData : format nécessaire pour envoyer un fichier (multipart/form-data)
      const formData = new FormData()
      formData.append('cover', file)
      const response = await api.post(`/instructor/courses/${course.id}/cover`, formData)
      toast.success(response.data.message)
      cancel()
      onUploaded(response.data.data.cover_url)
    } catch (err) {
      setError(getFieldErrors(err).cover ?? getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="overflow-hidden rounded-xl border border-border">
        {preview ? (
          <img src={preview} alt="Aperçu de la nouvelle couverture" className="aspect-video w-full object-cover" />
        ) : (
          <CourseCover course={course} />
        )}
      </div>

      <div className="flex flex-col justify-center gap-3">
        <p className="text-sm text-muted">
          {course.cover_url ? 'Remplacez l’image actuelle par une nouvelle.' : 'Sans image, un dégradé avec l’initiale du titre est affiché.'}{' '}
          JPG, PNG ou WebP, 2 Mo maximum. Format conseillé : 16/9 (ex. 1280 × 720).
        </p>

        {preview ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleUpload} className="btn btn-primary" disabled={uploading}>
              {uploading ? <Spinner /> : <Icon name="upload" className="size-4" />}
              Enregistrer l’image
            </button>
            <button type="button" onClick={cancel} className="btn btn-secondary" disabled={uploading}>
              Annuler
            </button>
          </div>
        ) : (
          // Le vrai <input type="file"> est caché : on clique sur le label stylé comme un bouton
          <label className={`btn btn-secondary w-fit has-focus-visible:outline-2 has-focus-visible:outline-primary ${locked ? 'pointer-events-none opacity-50' : ''}`}>
            <Icon name="image" className="size-4" /> Choisir une image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleChange} className="sr-only" disabled={locked} />
          </label>
        )}

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
