import { useSearchParams } from 'react-router'
import CourseCard, { CourseCardSkeleton } from '../../components/CourseCard'
import { EmptyState, ErrorState } from '../../components/Feedback'
import Highlight from '../../components/Highlight'
import Icon from '../../components/Icon'
import Pagination from '../../components/Pagination'
import { useApi } from '../../hooks/useApi'
import { LEVELS } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

const SORTS = {
  recent: 'Plus récentes',
  popular: 'Plus populaires',
  rating: 'Mieux notées',
  title: 'Titre (A → Z)',
}

/**
 * Catalogue public : recherche, filtres (catégorie, niveau), tri et pagination.
 * Les filtres sont rangés dans l'URL (?q=...&category=...) : on peut partager le lien
 * et le bouton « retour » du navigateur fonctionne.
 */
export default function CatalogPage() {
  useDocumentTitle('Catalogue')
  const [searchParams, setSearchParams] = useSearchParams()

  // Valeurs lues dans l'URL
  const q = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? ''
  const level = searchParams.get('level') ?? ''
  const sort = searchParams.get('sort') ?? 'recent'
  const page = Number(searchParams.get('page') ?? 1)

  const categories = useApi('/categories')
  const courses = useApi('/courses', { q, category, level, sort, page })

  /** Change un paramètre de l'URL ; tout changement de filtre ramène à la page 1. */
  function updateParam(name, value) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(name, value)
    else params.delete(name)
    if (name !== 'page') params.delete('page')
    setSearchParams(params)
  }

  function handleSearch(event) {
    event.preventDefault()
    // FormData lit la valeur du champ name="q" du formulaire
    const value = new FormData(event.target).get('q')
    updateParam('q', value.trim())
  }

  function resetFilters() {
    setSearchParams({})
  }

  const hasFilters = q || category || level

  return (
    <div className="container-page py-10">
      <header>
        <p className="eyebrow">CATALOGUE</p>
        <h1 className="section-title mt-3">
          Trouvez votre prochaine <Highlight>formation</Highlight>
        </h1>
        <p className="section-subtitle">Recherchez, filtrez par catégorie ou par niveau, et commencez dès aujourd’hui.</p>
      </header>

      {/* ---------- Barre de recherche et filtres ---------- */}
      <div className="card mt-10 grid gap-4 rounded-3xl p-5 md:grid-cols-12">
        <form onSubmit={handleSearch} className="md:col-span-5" role="search">
          <label htmlFor="search" className="label">
            Rechercher
          </label>
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            {/* key={q} : le champ est recréé (et donc remis à jour) quand q change dans l'URL */}
            <input
              key={q}
              id="search"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Titre ou mot-clé, puis Entrée"
              className="input pl-9"
            />
          </div>
        </form>

        <div className="md:col-span-3">
          <label htmlFor="category" className="label">
            Catégorie
          </label>
          <select id="category" value={category} onChange={(event) => updateParam('category', event.target.value)} className="input">
            <option value="">Toutes les catégories</option>
            {categories.data?.data.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="level" className="label">
            Niveau
          </label>
          <select id="level" value={level} onChange={(event) => updateParam('level', event.target.value)} className="input">
            <option value="">Tous</option>
            {Object.entries(LEVELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="sort" className="label">
            Trier par
          </label>
          <select id="sort" value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input">
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Résumé des filtres actifs */}
      {hasFilters && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted" aria-live="polite">
            {courses.data ? `${courses.data.meta.total} résultat(s)` : 'Recherche…'}
            {q && <> pour « {q} »</>}
          </span>
          <button type="button" onClick={resetFilters} className="flex cursor-pointer items-center gap-1 font-semibold text-primary hover:underline">
            <Icon name="x" className="size-4" /> Effacer les filtres
          </button>
        </div>
      )}

      {/* ---------- Résultats ---------- */}
      <div className="mt-6">
        {courses.error ? (
          <ErrorState message={courses.error.message} onRetry={courses.reload} />
        ) : !courses.data ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <CourseCardSkeleton key={n} />
            ))}
          </div>
        ) : courses.data.data.length === 0 ? (
          <EmptyState
            icon="search"
            title="Aucune formation trouvée"
            description="Essayez un autre mot-clé ou retirez certains filtres."
            action={
              <button type="button" onClick={resetFilters} className="btn btn-secondary">
                Voir toutes les formations
              </button>
            }
          />
        ) : (
          <>
            {/* Opacité réduite pendant le chargement de la page suivante */}
            <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${courses.loading ? 'opacity-60' : ''}`}>
              {courses.data.data.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
            <Pagination meta={courses.data.meta} onPageChange={(newPage) => updateParam('page', String(newPage))} />
          </>
        )}
      </div>
    </div>
  )
}
