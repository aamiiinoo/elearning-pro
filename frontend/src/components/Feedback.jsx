import Icon from './Icon'

/** Petite roue de chargement (dans un bouton par exemple). */
export function Spinner({ className = 'size-4' }) {
  return <Icon name="loader" className={`${className} animate-spin`} />
}

/** Chargement d'une page ou d'une section entière. */
export function PageLoader({ label = 'Chargement…' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted" role="status">
      <Spinner className="size-8 text-primary" />
      <p className="text-sm">{label}</p>
    </div>
  )
}

/** État vide : aucune donnée à afficher, avec une action facultative (bouton, lien). */
export function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon name={icon} className="size-6" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Erreur de chargement, avec un bouton « Réessayer ». */
export function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center" role="alert">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <Icon name="alert-circle" className="size-6" />
      </div>
      <h3 className="text-lg font-semibold">Impossible de charger les données</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-5">
          Réessayer
        </button>
      )}
    </div>
  )
}
