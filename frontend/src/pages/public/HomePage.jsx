import { Link } from 'react-router'
import CourseCard, { CourseCardSkeleton } from '../../components/CourseCard'
import HeroIllustration from '../../components/HeroIllustration'
import Icon from '../../components/Icon'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { homePathFor, plural } from '../../utils/format'

// Icône et couleur de chaque catégorie (par slug). Une catégorie inconnue prend l'icône "tag".
const CATEGORY_STYLES = {
  'developpement-web': { icon: 'code', className: 'bg-primary-soft text-primary' },
  'data-science': { icon: 'bar-chart', className: 'bg-sun-soft text-warning' },
  'design-et-ux': { icon: 'palette', className: 'bg-accent-soft text-accent' },
  'marketing-digital': { icon: 'megaphone', className: 'bg-sky-100 text-sky-700' },
  'gestion-de-projet': { icon: 'list-checks', className: 'bg-emerald-100 text-emerald-700' },
}
const DEFAULT_CATEGORY_STYLE = { icon: 'tag', className: 'bg-stone-100 text-stone-700' }

// Les avantages de la plateforme : uniquement des fonctionnalités qui existent vraiment
const ADVANTAGES = [
  { icon: 'target', title: 'Progression enregistrée', text: 'Chaque leçon terminée fait avancer votre barre de progression, sauvegardée sur votre compte.' },
  { icon: 'shield-check', title: 'Formations vérifiées', text: 'Un administrateur relit chaque formation avant sa publication dans le catalogue.' },
  { icon: 'clock', title: 'À votre rythme', text: 'Aucun horaire imposé : reprenez exactement là où vous vous êtes arrêté.' },
  { icon: 'message-square', title: 'Avis des étudiants', text: 'Les notes et commentaires des inscrits vous aident à choisir la bonne formation.' },
]

// Étapes du bloc « Comment ça marche »
const STEPS = [
  { icon: 'search', title: 'Choisissez une formation', text: 'Parcourez le catalogue par catégorie ou par niveau.' },
  { icon: 'play-circle', title: 'Suivez les leçons', text: 'Lisez le contenu, regardez la vidéo, puis marquez la leçon comme terminée.' },
  { icon: 'award', title: 'Terminez et donnez votre avis', text: 'Atteignez 100 % et aidez les autres étudiants avec une note.' },
]

export default function HomePage() {
  useDocumentTitle('Formations en ligne')
  const { user } = useAuth()

  // Trois appels à l'API publique : formations populaires, récentes, et catégories
  const popular = useApi('/courses', { sort: 'popular', per_page: 3 })
  const recent = useApi('/courses', { sort: 'recent', per_page: 3 })
  const categories = useApi('/categories')

  // Catégories qui ont au moins une formation, les plus fournies d'abord
  const categoryList = (categories.data?.data ?? [])
    .filter((category) => category.courses_count > 0)
    .sort((a, b) => b.courses_count - a.courses_count)

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="overflow-hidden">
        <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="eyebrow">Plateforme d’apprentissage</p>
            <h1 className="mt-4 text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
              Apprenez à votre rythme, progressez pour de vrai.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted">
              Des formations concrètes en développement web, data, design et gestion de projet, créées par des formateurs
              et vérifiées par notre équipe. Suivez votre progression leçon après leçon.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link to="/courses" className="btn btn-primary btn-pill">
                Découvrir les formations <Icon name="arrow-right" className="size-5" />
              </Link>
              <a href="#comment-ca-marche" className="group flex items-center gap-3 text-sm font-bold text-foreground">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent-bright text-white shadow-lg shadow-accent-bright/30 transition-transform duration-150 group-hover:scale-105">
                  <Icon name="arrow-down" className="size-5" />
                </span>
                <span className="underline underline-offset-4">Comment ça marche</span>
              </a>
            </div>

            {/* Quelques chiffres réels, venant de l'API */}
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {popular.data && <HeroStat value={popular.data.meta.total} label="formations publiées" />}
              {categories.data && <HeroStat value={categories.data.data.length} label="catégories" />}
              <HeroStat value="100 %" label="gratuit" />
            </dl>
          </div>

          <div className="hidden lg:block">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* ---------- Catégories populaires ---------- */}
      {categoryList.length > 0 && (
        <section className="container-page pt-8">
          <h2 className="section-title">Catégories populaires</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {categoryList.map((category) => {
              const style = CATEGORY_STYLES[category.slug] ?? DEFAULT_CATEGORY_STYLE
              return (
                <Link
                  key={category.id}
                  to={`/courses?category=${category.slug}`}
                  className="card group flex flex-col gap-4 p-5 transition-colors duration-150 hover:border-primary"
                >
                  <span className={`flex size-11 items-center justify-center rounded-lg ${style.className}`}>
                    <Icon name={style.icon} className="size-5" />
                  </span>
                  <span>
                    <span className="block font-bold group-hover:text-primary">{category.name}</span>
                    <span className="text-sm text-muted">{plural(category.courses_count, 'formation', 'formations')}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* ---------- Formations populaires, sur un bandeau foncé ---------- */}
      <CourseSection
        title="Formations populaires"
        icon="flame"
        result={popular}
        link="/courses?sort=popular"
        highlighted
      />

      {/* ---------- Nouveautés ---------- */}
      <CourseSection title="Nouveautés" icon="layers" result={recent} link="/courses" />

      {/* ---------- Avantages ---------- */}
      <section className="container-page pt-20">
        <h2 className="section-title">Pourquoi apprendre ici ?</h2>
        <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((advantage) => (
            <div key={advantage.title}>
              <span className="flex size-11 items-center justify-center rounded-lg bg-ink text-white">
                <Icon name={advantage.icon} className="size-5" />
              </span>
              <h3 className="mt-4 font-bold">{advantage.title}</h3>
              <p className="mt-1 text-sm text-muted">{advantage.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Comment ça marche ---------- */}
      <section id="comment-ca-marche" className="container-page scroll-mt-24 pt-20">
        <h2 className="section-title">Comment ça marche ?</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="card p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon name={step.icon} />
                </span>
                <span className="font-display text-3xl font-bold text-stone-300">0{index + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Appel à l'action ---------- */}
      <section className="container-page pt-20">
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary p-8 text-white md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="font-display text-3xl font-bold">Vous avez un savoir à partager ?</h2>
            <p className="mt-2 max-w-xl text-teal-50">
              Créez un compte formateur, construisez vos formations leçon par leçon et suivez la progression de vos
              étudiants.
            </p>
          </div>
          <Link to={user ? homePathFor(user) : '/register'} className="btn btn-pill shrink-0 bg-white text-primary shadow-none hover:bg-teal-50">
            {user ? 'Accéder à mon espace' : 'Devenir formateur'} <Icon name="arrow-right" className="size-5" />
          </Link>
        </div>
      </section>
    </>
  )
}

/** Un chiffre du hero : « 6 formations publiées ». */
function HeroStat({ value, label }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block font-display text-3xl font-bold">{value}</span>
        <span className="text-sm text-muted">{label}</span>
      </dd>
    </div>
  )
}

/**
 * Une rangée de 3 formations avec un titre et un lien « Tout voir ».
 * highlighted : les cartes sont posées sur un bandeau ardoise foncé.
 */
function CourseSection({ title, icon, result, link, highlighted = false }) {
  const { data, loading, error } = result

  // En cas d'erreur, on n'affiche pas la section (l'accueil reste utilisable)
  if (error) return null

  return (
    <section className="container-page pt-20">
      <div className="flex items-end justify-between gap-4">
        <h2 className="section-title flex items-center gap-3">
          <Icon name={icon} className="size-8 text-accent-bright" />
          {title}
        </h2>
        <Link to={link} className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
          Tout voir <Icon name="arrow-right" className="size-4" />
        </Link>
      </div>

      <div className="relative mt-8">
        {/* Bandeau foncé derrière la moitié basse des cartes */}
        {highlighted && <div className="absolute inset-x-0 top-24 -bottom-8 rounded-2xl bg-ink sm:-inset-x-6" aria-hidden="true" />}
        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading && !data
            ? [1, 2, 3].map((n) => <CourseCardSkeleton key={n} />)
            : data.data.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
      </div>
    </section>
  )
}
