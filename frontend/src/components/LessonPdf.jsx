import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { Spinner } from './Feedback'
import Icon from './Icon'

/**
 * Support PDF d'une leçon : lecture dans la page et téléchargement.
 *
 * Le PDF est protégé par l'API (token obligatoire) : un simple lien <a href> ne fonctionnerait pas,
 * car le navigateur n'enverrait pas l'en-tête Authorization. On le télécharge donc avec axios
 * (responseType 'blob' = fichier binaire), puis on crée une adresse temporaire avec URL.createObjectURL.
 */
export default function LessonPdf({ lessonId, fileName }) {
  const [fileUrl, setFileUrl] = useState(null) // adresse temporaire du PDF une fois chargé
  const [showViewer, setShowViewer] = useState(false)
  const [loading, setLoading] = useState(false)

  // Libère l'adresse temporaire quand on quitte la leçon (évite de garder le fichier en mémoire)
  useEffect(() => {
    return () => {
      if (fileUrl) URL.revokeObjectURL(fileUrl)
    }
  }, [fileUrl])

  /** Charge le PDF depuis l'API (une seule fois) et renvoie son adresse temporaire. */
  async function loadFile() {
    if (fileUrl) return fileUrl
    setLoading(true)
    try {
      const response = await api.get(`/lessons/${lessonId}/pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      setFileUrl(url)
      return url
    } catch {
      toast.error('Impossible de charger le fichier PDF. Réessayez plus tard.')
      return null
    } finally {
      setLoading(false)
    }
  }

  async function toggleViewer() {
    if (showViewer) {
      setShowViewer(false)
      return
    }
    const url = await loadFile()
    if (url) setShowViewer(true)
  }

  async function download() {
    const url = await loadFile()
    if (!url) return
    // Lien invisible avec l'attribut download, cliqué par le code
    const link = document.createElement('a')
    link.href = url
    link.download = fileName || 'lecon.pdf'
    link.click()
  }

  return (
    <section className="card mt-6 overflow-hidden" aria-label="Support PDF de la leçon">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon name="file-text" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Support PDF</p>
          <p className="truncate text-sm text-muted" title={fileName}>
            {fileName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* La lecture dans la page est réservée aux écrans moyens et grands (peu de mobiles affichent un PDF intégré) */}
          <button type="button" onClick={toggleViewer} disabled={loading} className="btn btn-secondary btn-sm hidden sm:inline-flex">
            {loading && !showViewer ? <Spinner /> : <Icon name={showViewer ? 'eye-off' : 'eye'} className="size-4" />}
            {showViewer ? 'Masquer' : 'Lire ici'}
          </button>
          <button type="button" onClick={download} disabled={loading} className="btn btn-primary btn-sm">
            <Icon name="download" className="size-4" /> Télécharger
          </button>
        </div>
      </div>

      {showViewer && fileUrl && (
        <iframe src={fileUrl} title={`Document PDF : ${fileName}`} className="h-[75vh] w-full border-t border-border" />
      )}
    </section>
  )
}
