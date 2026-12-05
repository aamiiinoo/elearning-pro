import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CourseCard, { CourseCardSkeleton } from '../../components/CourseCard'
import Icon from '../../components/Icon'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { homePathFor } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

// Étapes du bloc « Comment ça marche »
const STEPS = [
  { icon: 'search', title: 'Choisissez une formation', text: 'Parcourez le catalogue par catégorie ou par niveau.' },
  { icon: 'play-circle', title: 'Suivez les leçons', text: 'Avancez à votre rythme, leçon après leçon.' },
  { icon: 'award', title: 'Terminez et progressez', text: 'Suivez votre progression jusqu’à 100 % et laissez un avis.' },
]

export default function HomePage() {
  useDocumentTitle('Formations en ligne')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  // Trois appels à l'API publique : formations populaires, récentes, et catégories
  const popular = useApi('/courses', { sort: 'popular', per_page: 3 })
  const recent = useApi('/courses', { sort: 'recent', per_page: 3 })
  const categories = useApi('/categories')

  function handleSearch(event) {
    event.preventDefault() // empêche le rechargement de la page
    navigate(search.trim() ? `/courses?q=${encodeURIComponent(search.trim())}` : '/courses')
  }

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="border-b border-border bg-white">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="badge bg-primary-soft text-primary">
              <Icon name="graduation-cap" className="size-3.5" /> Plateforme de formation en ligne
            </span>
            <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
              Apprenez à votre rythme, <span className="text-primary">progressez pour de vrai.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Des formations concrètes en développement web, data, design et gestion de projet, créées par des
              formateurs passionnés. Suivez votre progression leçon après leçon.
            </p>

            {/* Recherche : redirige vers le catalogue avec ?q=... */}
            <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row" role="search">
              <label htmlFor="home-search" className="sr-only">
                Rechercher une formation
              </label>
              <div className="relative flex-1">
                <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted" />
                <input
                  id="home-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Ex. JavaScript, Python, Scrum…"
                  className="input py-3 pl-10"
                />
              </div>
              <button type="submit" className="btn btn-primary px-6 py-3">
                Rechercher
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              {popular.data && (
                <span className="flex items-center gap-1.5">
                  <Icon name="book-open" className="size-4 text-primary" /> {popular.data.meta.total} formations publiées
                </span>
              )}
              {categories.data && (
                <span className="flex items-center gap-1.5">
                  <Icon name="layers" className="size-4 text-primary" /> {categories.data.data.length} catégories
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Icon name="check-circle" className="size-4 text-primary" /> Accès gratuit
              </span>
            </div>
          </div>

          {/* Illustration décorative : une carte de progression */}
          <div className="relative mx-auto hidden w-full max-w-md lg:block" aria-hidden="true">
            <div className="absolute -top-6 -right-6 size-40 rounded-full bg-primary-soft" />
            <div className="absolute -bottom-8 -left-8 size-32 rounded-full bg-accent-soft" />
            <div className="card relative p-6 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-teal-600 to-emerald-400 text-xl font-extrabold text-white">
                  J
                </div>
                <div>
                  <p className="font-bold">JavaScript moderne</p>
                  <p className="text-sm text-muted">Leçon 4 sur 6</p>
                </div>
              </div>
              <div className="mt-5 h-2 rounded-full bg-slate-200">
                <div className="h-2 w-2/3 rounded-full bg-primary" />
              </div>
              <ul className="mt-5 space-y-3 text-sm">
                {['Variables et types', 'Fonctions fléchées', 'Tableaux et objets'].map((title) => (
                  <li key={title} className="flex items-center gap-2">
                    <Icon name="check-circle" className="size-5 text-success" /> {title}
                  </li>
                ))}
                <li className="flex items-center gap-2 font-semibold text-primary">
                  <Icon name="play-circle" className="size-5" /> Promesses et async/await
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Catégories ---------- */}
      {categories.data && categories.data.data.length > 0 && (
        <section className="container-page pt-14">
          <h2 className="text-2xl font-bold">Explorer par catégorie</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            {categories.data.data.map((category) => (
              <Link
                key={category.id}
                to={`/courses?category=${category.slug}`}
                className="card flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                <Icon name="tag" className="size-4" />
                {category.name}
                <span className="rounded-full bg-slate-100 px-2 text-xs text-muted">{category.courses_count}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Formations populaires puis récentes ---------- */}
      <CourseSection title="Les plus populaires" subtitle="Les formations qui comptent le plus d’inscrits." result={popular} link="/courses?sort=popular" />
      <CourseSection title="Nouveautés" subtitle="Les dernières formations publiées." result={recent} link="/courses" />

      {/* ---------- Comment ça marche ---------- */}
      <section className="container-page pt-16">
        <h2 className="text-center text-2xl font-bold">Comment ça marche ?</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="card p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon name={step.icon} />
                </span>
                <span className="text-sm font-bold text-muted">Étape {index + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Appel à l'action ---------- */}
      <section className="container-page pt-16">
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="text-2xl font-bold">Vous avez un savoir à partager ?</h2>
            <p className="mt-2 max-w-xl text-teal-50">
              Créez un compte formateur, construisez vos formations leçon par leçon et suivez la progression de vos
              étudiants.
            </p>
          </div>
          <Link to={user ? homePathFor(user) : '/register'} className="btn shrink-0 bg-white px-6 py-3 text-primary hover:bg-teal-50">
            {user ? 'Accéder à mon espace' : 'Devenir formateur'} <Icon name="arrow-right" className="size-4" />
          </Link>
        </div>
      </section>
    </>
  )
}

/** Une rangée de 3 formations avec un titre et un lien « Tout voir ». */
function CourseSection({ title, subtitle, result, link }) {
  const { data, loading, error } = result

  // En cas d'erreur, on n'affiche pas la section (l'accueil reste utilisable)
  if (error) return null

  return (
    <section className="container-page pt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-1 text-muted">{subtitle}</p>
        </div>
        <Link to={link} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
          Tout voir <Icon name="arrow-right" className="size-4" />
        </Link>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading && !data
          ? [1, 2, 3].map((n) => <CourseCardSkeleton key={n} />)
          : data.data.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>
    </section>
  )
}
