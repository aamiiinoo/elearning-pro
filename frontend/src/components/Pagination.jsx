import Icon from './Icon'

/**
 * Pagination à partir du "meta" renvoyé par Laravel (current_page, last_page, total, from, to).
 * onPageChange(numéro) est appelé quand l'utilisateur change de page.
 */
export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null

  const current = meta.current_page
  const last = meta.last_page

  // Pages affichées : la première, la dernière, et celles autour de la page courante
  const pages = []
  for (let page = 1; page <= last; page++) {
    if (page === 1 || page === last || Math.abs(page - current) <= 1) {
      pages.push(page)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <nav className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between" aria-label="Pagination">
      <p className="text-sm text-muted">
        {meta.from} à {meta.to} sur {meta.total} résultats
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="btn btn-secondary px-2.5"
          onClick={() => onPageChange(current - 1)}
          disabled={current === 1}
          aria-label="Page précédente"
        >
          <Icon name="chevron-left" className="size-4" />
        </button>
        {pages.map((page, index) =>
          page === '…' ? (
            <span key={`dots-${index}`} className="px-2 text-muted">
              …
            </span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`btn min-w-10 px-3 ${page === current ? 'btn-primary' : 'btn-secondary'}`}
              aria-current={page === current ? 'page' : undefined}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          className="btn btn-secondary px-2.5"
          onClick={() => onPageChange(current + 1)}
          disabled={current === last}
          aria-label="Page suivante"
        >
          <Icon name="chevron-right" className="size-4" />
        </button>
      </div>
    </nav>
  )
}
