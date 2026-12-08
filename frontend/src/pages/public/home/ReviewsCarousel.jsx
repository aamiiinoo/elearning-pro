import { useRef } from 'react'
import { Link } from 'react-router'
import Highlight from '../../../components/Highlight'
import Icon from '../../../components/Icon'
import Reveal from '../../../components/Reveal'
import { Stars } from '../../../components/StarRating'
import { formatRating, initials } from '../../../utils/format'

/**
 * Avis d'étudiants : de vrais avis (GET /api/reviews/featured : note >= 4 avec commentaire),
 * dans une bande qui défile horizontalement avec deux flèches.
 * La bande reste aussi défilable à la souris, au doigt et au clavier (scroll natif).
 */
export default function ReviewsCarousel({ reviews, stats }) {
  const trackRef = useRef(null)

  if (reviews.length === 0) return null

  // Fait défiler la bande d'une carte vers la gauche (-1) ou la droite (+1)
  function scrollBy(direction) {
    const track = trackRef.current
    const card = track.querySelector('li')
    track.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: 'smooth' })
  }

  return (
    <Reveal as="section" aria-labelledby="reviews-title" className="container-page pt-24">
      <div className="grid gap-10 lg:grid-cols-[18rem_1fr] lg:items-center">
        {/* Colonne de gauche : titre, note globale, flèches */}
        <div>
          <Icon name="quote" className="size-10 text-accent-bright" />
          <h2 id="reviews-title" className="section-title mt-4 text-4xl sm:text-5xl">
            Ce que disent nos <Highlight>étudiants</Highlight>
          </h2>
          {stats?.average_rating != null && (
            <p className="mt-4 text-sm text-muted">
              Note moyenne <strong className="text-foreground">{formatRating(stats.average_rating)}/5</strong> sur{' '}
              {stats.reviews} avis vérifiés d’étudiants inscrits.
            </p>
          )}
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => scrollBy(-1)} className="btn btn-secondary size-12 p-0" aria-label="Avis précédents">
              <Icon name="arrow-left" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} className="btn btn-dark size-12 p-0" aria-label="Avis suivants">
              <Icon name="arrow-right" />
            </button>
          </div>
        </div>

        {/* Bande d'avis (défilement horizontal, cartes « aimantées » avec scroll-snap).
            « relative » est important : sans lui, les textes sr-only (position absolute) des cartes
            cachées ne sont pas coupés par la bande et élargissent toute la page sur mobile. */}
        <ul
          ref={trackRef}
          className="relative -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none]"
          tabIndex={0}
          aria-label="Avis d’étudiants (défilement horizontal)"
        >
          {reviews.map((review) => (
            <li key={review.id} className="flex w-80 shrink-0 snap-start flex-col rounded-3xl border border-border bg-white p-6 shadow-sm">
              <Stars rating={review.rating} />
              <span className="sr-only">Note : {review.rating} sur 5</span>
              <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-foreground">« {review.comment} »</blockquote>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent" aria-hidden="true">
                  {initials(review.author.name)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{review.author.name}</p>
                  <Link to={`/courses/${review.course.slug}`} className="block truncate text-xs text-muted hover:text-primary hover:underline">
                    {review.course.title}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}
