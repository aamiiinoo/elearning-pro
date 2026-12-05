import { Link, useParams } from 'react-router'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import ProgressBar from '../../components/ProgressBar'
import { RatingSummary, Stars } from '../../components/StarRating'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatDate, initials } from '../../utils/format'

/** Inscrits d'une formation du formateur, avec la progression de chacun. */
export default function CourseStudentsPage() {
  const { id } = useParams()
  const { data, loading, error, reload } = useApi(`/instructor/courses/${id}/students`)
  useDocumentTitle(data ? `Inscrits : ${data.meta.course.title}` : 'Inscrits')

  if (loading && !data) return <PageLoader />

  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const students = data.data
  const { course, total_lessons: totalLessons } = data.meta
  const completed = students.filter((student) => student.completed_at).length
  const average = students.length
    ? Math.round(students.reduce((sum, student) => sum + student.progress.percent, 0) / students.length)
    : 0

  return (
    <div className="container-page py-8 lg:py-10">
      <Link to="/instructor/courses" className="flex w-fit items-center gap-1 text-sm text-muted hover:text-primary">
        <Icon name="arrow-left" className="size-4" /> Mes formations
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Inscrits et progression</h1>
      <p className="mt-2 text-muted">
        <Link to={`/instructor/courses/${course.id}/edit`} className="font-semibold text-foreground hover:text-primary">
          {course.title}
        </Link>{' '}
        · {totalLessons} leçon(s)
      </p>

      {students.length === 0 ? (
        <div className="mt-8">
          <EmptyState icon="users" title="Aucun inscrit pour le moment" description="Les étudiants inscrits à cette formation apparaîtront ici avec leur progression." />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <p className="text-sm text-muted">Inscrits</p>
              <p className="mt-1 text-3xl font-bold">{students.length}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm text-muted">Formation terminée</p>
              <p className="mt-1 text-3xl font-bold">{completed}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm text-muted">Progression moyenne</p>
              <p className="mt-1 text-3xl font-bold">{average} %</p>
            </div>
          </div>

          <div className="card mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-muted uppercase">
                <tr>
                  <th scope="col" className="px-5 py-3">Étudiant</th>
                  <th scope="col" className="px-5 py-3">Inscrit le</th>
                  <th scope="col" className="min-w-48 px-5 py-3">Progression</th>
                  <th scope="col" className="px-5 py-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-muted">
                          {initials(student.user.name)}
                        </span>
                        <div>
                          <p className="font-semibold">{student.user.name}</p>
                          <p className="text-xs text-muted">{student.user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted">{formatDate(student.enrolled_at)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ProgressBar percent={student.progress.percent} showLabel={false} className="flex-1" />
                        <span className="w-20 text-right text-xs whitespace-nowrap tabular-nums text-muted">
                          {student.progress.completed_lessons}/{student.progress.total_lessons} · {student.progress.percent} %
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {student.completed_at ? (
                        <span className="badge bg-success-soft text-success">
                          <Icon name="check-circle" className="size-3.5" /> Terminée
                        </span>
                      ) : (
                        <span className="badge bg-slate-100 text-slate-700">En cours</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ReviewsSection reviews={data.reviews} />
    </div>
  )
}

/** Avis laissés par les étudiants sur cette formation. */
function ReviewsSection({ reviews }) {
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null

  return (
    <section className="mt-10" aria-labelledby="reviews-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="reviews-title" className="text-xl font-bold">
          Avis des étudiants
        </h2>
        <RatingSummary rating={average} count={reviews.length} />
      </div>

      {reviews.length === 0 ? (
        <p className="card mt-4 p-6 text-sm text-muted">Aucun avis pour le moment. Les étudiants inscrits peuvent noter la formation.</p>
      ) : (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="card p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{review.user?.name}</p>
                <Stars rating={review.rating} />
              </div>
              <p className="mt-1 text-xs text-muted">{formatDate(review.created_at)}</p>
              {review.comment && <p className="mt-3 text-sm">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
