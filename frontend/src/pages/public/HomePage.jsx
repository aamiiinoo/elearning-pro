import { Link } from 'react-router'
import ArrowDot from '../../components/ArrowDot'
import CourseCard, { CourseCardSkeleton } from '../../components/CourseCard'
import Highlight from '../../components/Highlight'
import Reveal from '../../components/Reveal'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import CallToAction from './home/CallToAction'
import CategoryMarquee from './home/CategoryMarquee'
import FaqSection from './home/FaqSection'
import HomeHero from './home/HomeHero'
import HowItWorks from './home/HowItWorks'
import InstructorsSection from './home/InstructorsSection'
import KeyFigures from './home/KeyFigures'
import ReviewsCarousel from './home/ReviewsCarousel'

/**
 * Page d'accueil. Chaque section est un component du dossier home/.
 * Toutes les données viennent de l'API publique (aucun chiffre ni avis inventé) :
 * GET /stats, /courses, /categories, /reviews/featured, /instructors.
 */
export default function HomePage() {
  useDocumentTitle('Formations en ligne')
  const { user } = useAuth()

  // Les appels partent en parallèle ; chaque section s'affiche dès que ses données arrivent
  const stats = useApi('/stats')
  const popular = useApi('/courses', { sort: 'popular', per_page: 6 })
  const categories = useApi('/categories')
  const reviews = useApi('/reviews/featured')
  const instructors = useApi('/instructors')

  // Catégories qui ont au moins une formation publiée (sinon le filtre serait vide)
  const categoryList = (categories.data?.data ?? []).filter((category) => category.courses_count > 0)

  return (
    <>
      <HomeHero stats={stats.data?.data ?? null} instructors={instructors.data?.data ?? []} user={user} />
      <CategoryMarquee categories={categoryList} />
      <KeyFigures stats={stats.data?.data ?? null} />
      <PopularCourses result={popular} />
      <HowItWorks />
      <ReviewsCarousel reviews={reviews.data?.data ?? []} stats={stats.data?.data ?? null} />
      <InstructorsSection instructors={instructors.data?.data ?? []} />
      <FaqSection />
      <CallToAction user={user} />
    </>
  )
}

/** Les 6 formations les plus suivies, en cartes riches, + bouton « Toutes les formations ». */
function PopularCourses({ result }) {
  const { data, loading, error } = result

  // En cas d'erreur, on n'affiche pas la section (l'accueil reste utilisable)
  if (error) return null

  return (
    <Reveal as="section" aria-labelledby="popular-title" className="container-page pt-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="popular-title" className="section-title">
          Des formations <Highlight>concrètes</Highlight> et vérifiées par notre équipe
        </h2>
        <p className="section-subtitle">Les formations les plus suivies par nos apprenants en ce moment.</p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading && !data
          ? [1, 2, 3, 4, 5, 6].map((n) => <CourseCardSkeleton key={n} />)
          : data.data.map((course) => <CourseCard key={course.id} course={course} />)}
      </div>

      <div className="mt-12 text-center">
        <Link to="/courses" className="btn btn-dark btn-lg">
          Toutes les formations <ArrowDot className="text-primary" />
        </Link>
      </div>
    </Reveal>
  )
}
