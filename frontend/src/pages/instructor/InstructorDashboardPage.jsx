import { Link } from 'react-router'
import { StatusBadge } from '../../components/Badges'
import { ChartCard, MonthlyChart } from '../../components/Charts'
import { EmptyState, ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../context/useAuth'
import { useApi } from '../../hooks/useApi'
import { formatRating } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Tableau de bord du formateur : statistiques de SES formations + graphique des inscriptions. */
export default function InstructorDashboardPage() {
  useDocumentTitle('Tableau de bord formateur')
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi('/instructor/stats')

  if (loading && !data) return <PageLoader />

  const newCourseButton = (
    <Link to="/instructor/courses/new" className="btn btn-primary">
      <Icon name="plus" className="size-4" /> Nouvelle formation
    </Link>
  )

  return (
    <div className="container-page space-y-8 py-8 lg:py-10">
      <PageHeader title="Tableau de bord" description={`Bonjour ${user.name.split(' ')[0]}, voici l’activité de vos formations.`} actions={newCourseButton} />

      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : data.data.totals.courses === 0 ? (
        <EmptyState
          icon="book-open"
          title="Vous n’avez pas encore de formation"
          description="Créez votre première formation, ajoutez des leçons puis envoyez-la en validation."
          action={newCourseButton}
        />
      ) : (
        <Dashboard stats={data.data} />
      )}
    </div>
  )
}

function Dashboard({ stats }) {
  const { totals } = stats
  const noEnrollment = stats.enrollments_per_month.every((month) => month.count === 0)

  return (
    <>
      {/* Indicateurs clés */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="library"
          label="Formations créées"
          value={totals.courses}
          detail={`${totals.pending} en attente · ${totals.draft + totals.rejected} à compléter`}
        />
        <StatCard icon="check-circle" label="Formations publiées" value={totals.published} detail="Visibles dans le catalogue" tone="success" />
        <StatCard
          icon="users"
          label="Étudiants inscrits"
          value={totals.students}
          detail={`${totals.enrollments} inscription(s) · ${totals.completion_rate} % de complétion`}
          tone="accent"
        />
        <StatCard
          icon="star"
          label="Note moyenne"
          value={totals.average_rating !== null ? formatRating(totals.average_rating) : '—'}
          detail={`${totals.reviews} avis`}
          tone="warning"
        />
      </div>

      <ChartCard title="Inscriptions par mois" description="Nouvelles inscriptions à vos formations sur les 6 derniers mois." isEmpty={noEnrollment}>
        <MonthlyChart data={stats.enrollments_per_month} name="Inscriptions" />
      </ChartCard>

      {/* Tableau par formation */}
      <section className="card overflow-hidden">
        <h2 className="border-b border-border px-5 py-4 font-bold">Résultats par formation</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs font-semibold tracking-wide text-muted uppercase">
              <tr>
                <th scope="col" className="px-5 py-3">Formation</th>
                <th scope="col" className="px-5 py-3">Statut</th>
                <th scope="col" className="px-5 py-3 text-right">Inscrits</th>
                <th scope="col" className="px-5 py-3 text-right">Terminées</th>
                <th scope="col" className="px-5 py-3 text-right">Note</th>
                <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stats.courses.map((course) => (
                <tr key={course.id} className="hover:bg-stone-50">
                  <td className="px-5 py-3 font-medium">
                    <Link to={`/instructor/courses/${course.id}/edit`} className="hover:text-primary">
                      {course.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={course.status} /></td>
                  <td className="px-5 py-3 text-right tabular-nums">{course.students}</td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {course.completed} <span className="text-muted">({course.completion_rate} %)</span>
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">
                    {course.average_rating !== null ? `${formatRating(course.average_rating)} / 5` : '—'}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link to={`/instructor/courses/${course.id}/students`} className="font-semibold whitespace-nowrap text-primary hover:underline">
                      Voir les inscrits
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
