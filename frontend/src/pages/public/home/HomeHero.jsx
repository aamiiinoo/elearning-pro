import { Link, useNavigate } from 'react-router'
import ArrowDot from '../../../components/ArrowDot'
import Highlight from '../../../components/Highlight'
import Icon from '../../../components/Icon'
import { formatRating, homePathFor } from '../../../utils/format'
import photoBureau from '../../../assets/photos/etudiant-bureau.webp'
import photoCasque from '../../../assets/photos/etudiant-casque.webp'
import photoBibliotheque from '../../../assets/photos/etudiante-bibliotheque.webp'
import photoOrdinateur from '../../../assets/photos/etudiante-ordinateur.webp'

/**
 * Hero de l'accueil : badge avec de vrais chiffres, grand titre serif, recherche,
 * puis une mosaïque de cartes de hauteurs différentes (photos + chiffres + communauté).
 *
 * Props : stats (GET /api/stats, peut être null pendant le chargement),
 *         instructors (GET /api/instructors : leurs photos dans le badge), user (connecté ou null)
 */
export default function HomeHero({ stats, instructors, user }) {
  const navigate = useNavigate()

  // La recherche envoie vers le catalogue avec ?q=...
  function handleSearch(event) {
    event.preventDefault()
    const q = new FormData(event.target).get('q').trim()
    navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses')
  }

  const faces = instructors.filter((instructor) => instructor.avatar_url).slice(0, 3)

  return (
    <section className="container-page pt-8 pb-16 lg:pt-12">
      <div className="mx-auto max-w-4xl text-center">
        {/* Badge : vraie note moyenne et vrai nombre d'apprenants */}
        {stats && (
          <p className="inline-flex items-center gap-3 rounded-full border border-border bg-white py-1.5 pr-4 pl-1.5 text-sm text-muted shadow-sm">
            {faces.length > 0 && (
              <span className="flex -space-x-2" aria-hidden="true">
                {faces.map((instructor) => (
                  <img key={instructor.id} src={instructor.avatar_url} alt="" className="size-7 rounded-full border-2 border-white object-cover" />
                ))}
              </span>
            )}
            <span>
              <strong className="font-semibold text-foreground">{stats.learners} apprenants</strong>
              {stats.average_rating !== null && (
                <>
                  {' '}· note moyenne <strong className="font-semibold text-foreground">{formatRating(stats.average_rating)}/5</strong>
                </>
              )}
            </span>
          </p>
        )}

        <h1 className="mt-6 font-display text-5xl leading-[1.05] font-light tracking-tight sm:text-6xl lg:text-7xl">
          Construisez votre <Highlight variant="circle">avenir</Highlight>
          <br className="hidden sm:block" /> avec nos formations en ligne
        </h1>

        {/* Recherche : mène au catalogue filtré */}
        <form onSubmit={handleSearch} role="search" className="mx-auto mt-10 flex max-w-xl items-center gap-2 rounded-full border border-border bg-white p-1.5 pl-5 shadow-lg shadow-primary/5 focus-within:border-primary">
          <label htmlFor="hero-search" className="sr-only">
            Rechercher une formation
          </label>
          <Icon name="search" className="size-5 shrink-0 text-muted" />
          <input
            id="hero-search"
            name="q"
            type="search"
            placeholder="Ex. : JavaScript, design, Scrum…"
            className="min-w-0 flex-1 bg-transparent py-2 text-base placeholder:text-stone-400 focus:outline-none"
          />
          <button type="submit" className="btn btn-dark pr-1.5">
            Rechercher <ArrowDot className="size-7 text-primary" />
          </button>
        </form>
      </div>

      {/* Mosaïque : 5 colonnes alignées en bas, de hauteurs différentes */}
      <div className="mt-14 grid grid-cols-2 items-end gap-4 md:grid-cols-3 lg:grid-cols-5">
        {/* Colonne 1 : photo + chiffre vert */}
        <div className="hidden flex-col gap-4 md:flex">
          <Photo src={photoBureau} alt="Un étudiant suit une formation sur son ordinateur portable" className="h-56" />
          <div className="flex h-40 flex-col justify-end rounded-3xl bg-primary p-5 text-background">
            <p className="font-display text-5xl font-light">{stats?.published_courses ?? '—'}</p>
            <p className="mt-1 text-sm text-background/80">formations publiées et vérifiées</p>
          </div>
        </div>

        {/* Colonne 2 : grande photo avec un chiffre posé dessus */}
        <figure className="relative h-80 overflow-hidden rounded-3xl lg:h-96">
          <img src={photoBibliotheque} alt="Une étudiante travaille dans une grande bibliothèque" className="size-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent p-5 pt-16 text-white">
            <span className="block font-display text-5xl font-light">{stats?.completed_enrollments ?? '—'}</span>
            <span className="text-sm text-white/90">formations terminées par nos apprenants</span>
          </figcaption>
        </figure>

        {/* Colonne 3 : carte orange « Rejoindre la communauté » */}
        <div className="flex h-72 flex-col justify-between rounded-3xl bg-accent p-6 text-white">
          <Icon name="users" className="size-8 text-white/80" />
          <div>
            <p className="font-display text-2xl leading-tight font-light">
              Rejoignez une communauté qui <em>apprend</em> chaque jour.
            </p>
            <Link to={user ? homePathFor(user) : '/register'} className="btn mt-5 bg-white text-accent hover:bg-accent-soft">
              {user ? 'Mon espace' : 'Créer mon compte'}
            </Link>
          </div>
        </div>

        {/* Colonne 4 : grande photo avec une phrase */}
        <figure className="relative hidden h-80 overflow-hidden rounded-3xl md:block lg:h-[22rem]">
          <img src={photoOrdinateur} alt="Une étudiante souriante échange en visio depuis son ordinateur" className="size-full object-cover" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent p-5 pt-16 font-display text-2xl leading-tight font-light text-white">
            Apprendre à <em className="text-accent-light">son rythme</em>, où que l’on soit
          </figcaption>
        </figure>

        {/* Colonne 5 : carte verte + petite photo */}
        <div className="hidden flex-col gap-4 lg:flex">
          <div className="relative h-52 overflow-hidden rounded-3xl bg-forest p-5 text-right font-display text-2xl leading-snug font-light text-background">
            <p>Vérifiées</p>
            <p className="text-accent-light italic">Concrètes</p>
            <p>Gratuites</p>
            {/* Trait décoratif dessiné à la main */}
            <svg viewBox="0 0 160 70" className="absolute bottom-3 left-3 w-32 text-accent-bright" aria-hidden="true">
              <path d="M4 20c20 30 40 40 60 22S70 4 58 14s4 40 34 42 50-16 64-34" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <Photo src={photoCasque} alt="Un étudiant avec un casque audio suit une leçon" className="h-40" />
        </div>
      </div>
    </section>
  )
}

/** Photo arrondie de la mosaïque (chargée tout de suite : elle est en haut de page). */
function Photo({ src, alt, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-3xl ${className}`}>
      <img src={src} alt={alt} className="size-full object-cover" />
    </div>
  )
}
