import { Link } from 'react-router'
import { ChartCard, DonutChart, HorizontalBarChart, MonthlyChart } from '../../components/Charts'
import { ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useApi } from '../../hooks/useApi'
import { formatRating } from '../../utils/format'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'

/** Tableau de bord de l'administrateur : statistiques globales de la plateforme. */
export default function AdminDashboardPage() {
  useDocumentTitle('Tableau de bord admin')
  const { data, loading, error, reload } = useApi('/admin/stats')

  if (loading && !data) return <PageLoader />

  return (
    <div className="container-page space-y-8 py-10">
      <PageHeader title="Tableau de bord" description="Vue d’ensemble de la plateforme E-Learning Pro." />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : <Dashboard stats={data.data} />}
    </div>
  )
}

function Dashboard({ stats }) {
  const { users, courses, enrollments, reviews } = stats

  // Données adaptées au format des graphiques
  const topCourses = stats.top_courses.map((course) => ({ name: course.title, value: course.students }))
  const byCategory = stats.courses_by_category.filter((category) => category.count > 0)

  return (
    <>
      {/* Alerte : formations à valider */}
      {courses.pending > 0 && (
        <Link
          to="/admin/courses"
          className="flex items-center justify-between gap-4 rounded-xl border border-warning/30 bg-warning-soft px-5 py-4 text-warning transition-colors duration-150 hover:bg-amber-100"
        >
          <span className="flex items-center gap-3 font-semibold">
            <Icon name="clock" />
            {courses.pending} formation(s) en attente de validation
          </span>
          <span className="flex items-center gap-1 text-sm font-semibold">
            Examiner <Icon name="arrow-right" className="size-4" />
          </span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="users"
          label="Utilisateurs"
          value={users.total}
          detail={`${users.students} étudiants · ${users.instructors} formateurs · ${users.inactive} désactivé(s)`}
        />
        <StatCard
          icon="book-open"
          label="Formations publiées"
          value={courses.published}
          detail={`${courses.total} au total · ${courses.draft} brouillon(s) · ${courses.rejected} refusée(s)`}
          tone="accent"
        />
        <StatCard
          icon="award"
          label="Inscriptions"
          value={enrollments.total}
          detail={`${enrollments.completed} terminée(s) · ${enrollments.completion_rate} % de complétion`}
          tone="success"
        />
        <StatCard
          icon="star"
          label="Note moyenne"
          value={reviews.average_rating !== null ? formatRating(reviews.average_rating) : '—'}
          detail={`${reviews.total} avis publiés`}
          tone="warning"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Inscriptions par mois" description="Sur les 6 derniers mois." isEmpty={stats.enrollments_per_month.every((m) => m.count === 0)}>
          <MonthlyChart data={stats.enrollments_per_month} name="Inscriptions" />
        </ChartCard>
        <ChartCard title="Nouveaux utilisateurs par mois" description="Comptes créés sur les 6 derniers mois." isEmpty={stats.signups_per_month.every((m) => m.count === 0)}>
          <MonthlyChart data={stats.signups_per_month} name="Nouveaux comptes" color="#c2410c" />
        </ChartCard>
        <ChartCard title="Formations par catégorie" description="Formations publiées dans chaque catégorie." isEmpty={byCategory.length === 0}>
          <DonutChart data={byCategory} name="Formations" />
        </ChartCard>
        <ChartCard title="Formations les plus suivies" description="Nombre d’inscrits par formation." isEmpty={topCourses.length === 0}>
          <HorizontalBarChart data={topCourses} name="Inscrits" />
        </ChartCard>
      </div>
    </>
  )
}
