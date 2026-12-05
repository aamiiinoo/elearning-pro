import { useEffect, useRef } from 'react'
import { Spinner } from './Feedback'
import Icon from './Icon'

/**
 * Fenêtre modale basée sur l'élément HTML natif <dialog> :
 * le navigateur gère le fond grisé, la touche Échap et le focus.
 * size : 'md' (par défaut) ou 'lg' pour les formulaires plus larges.
 */
export function Modal({ open, onClose, title, size = 'md', children }) {
  const dialogRef = useRef(null)

  // Ouvre ou ferme le <dialog> quand la prop "open" change
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose} // appelé aussi quand on appuie sur Échap
      className={`m-auto w-[calc(100%-2rem)] ${size === 'lg' ? 'max-w-2xl' : 'max-w-lg'} rounded-xl bg-white p-0 text-foreground shadow-xl backdrop:bg-slate-900/50`}
      aria-labelledby="modal-title"
    >
      {open && (
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id="modal-title" className="text-lg font-bold">
              {title}
            </h2>
            <button type="button" onClick={onClose} className="btn btn-ghost -mt-1 -mr-2 px-2" aria-label="Fermer">
              <Icon name="x" className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

/** Demande de confirmation avant une action importante (suppression...). */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmer', danger = false, loading = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-secondary" disabled={loading}>
          Annuler
        </button>
        <button type="button" onClick={onConfirm} className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={loading}>
          {loading && <Spinner />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
