import Icon from '../../../components/Icon'
import Reveal from '../../../components/Reveal'
import { formatRating } from '../../../utils/format'

/**
 * Rangée de 4 chiffres clés, tous calculés par l'API (GET /api/stats).
 * La carte « apprenants » est mise en avant : orange et légèrement inclinée.
 */
export default function KeyFigures({ stats }) {
  if (!stats) return null

  const figures = [
    { icon: 'users', label: 'Apprenants inscrits', value: stats.learners, featured: true },
    { icon: 'book-open', label: 'Formations publiées', value: stats.published_courses },
    {
      icon: 'star',
      label: `Note moyenne (${stats.reviews} avis)`,
      value: stats.average_rating !== null ? `${formatRating(stats.average_rating)}/5` : '—',
    },
    { icon: 'award', label: 'Formations terminées', value: stats.completed_enrollments },
  ]

  return (
    <Reveal as="section" aria-labelledby="figures-title" className="container-page pt-16">
      <h2 id="figures-title" className="sr-only">
        La plateforme en chiffres
      </h2>
      <ul className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {figures.map((figure) => (
          <li
            key={figure.label}
            className={`flex flex-col justify-between gap-8 rounded-3xl p-6 transition-transform duration-300 ${
              figure.featured
                ? 'bg-accent text-white shadow-xl shadow-accent/25 lg:-rotate-3 lg:hover:rotate-0'
                : 'border border-border bg-white hover:-translate-y-1'
            }`}
          >
            <span
              className={`flex size-11 items-center justify-center rounded-full ${
                figure.featured ? 'bg-white/20 text-white' : 'bg-primary-soft text-primary'
              }`}
            >
              <Icon name={figure.icon} className="size-5" />
            </span>
            <div>
              <p className={`text-sm ${figure.featured ? 'text-white/90' : 'text-muted'}`}>{figure.label}</p>
              <p className="mt-1 font-display text-5xl font-light">{figure.value}</p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
