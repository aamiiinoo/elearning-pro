import { Link } from 'react-router'
import { ChartCard, DonutChart, HorizontalBarChart, MonthlyChart } from '../../components/Charts'
import { ErrorState, PageLoader } from '../../components/Feedback'
import Icon from '../../components/Icon'
import PageHeader from '../../components/PageHeader'
import StatCard from '../../components/StatCard'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatRating, timeAgo } from '../../utils/format'

// Icône et couleur de chaque type d'événement de l'activité récente
const ACTIVITY_STYLES = {
  user: { icon: 'user-plus', className: 'bg-primary-soft text-primary' },
  enrollment: { icon: 'book-open', className: 'bg-sun-soft text-warning' },
  review: { icon: 'star', className: 'bg-accent-soft text-accent' },
  submission: { icon: 'send', className: 'bg-slate-100 text-slate-700' },
}

/** Tableau de bord de l'administrateur : statistiques globales de la plateforme. */
export default function AdminDashboardPage() {
  useDocumentTitle('Tableau de bord admin')
  const { data, loading, error, reload } = useApi('/admin/stats')

  if (loading && !data) return <PageLoader />

  return (
    <div className="container-page space-y-8 py-8 lg:py-10">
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
      {/* Chiffres clés */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon="graduation-cap" label="Étudiants" value={users.students} detail={`${users.total} utilisateurs au total`} />
        <StatCard icon="presentation" label="Formateurs" value={users.instructors} tone="accent" />
        <StatCard
          icon="library"
          label="Formations publiées"
          value={courses.published}
          detail={`${courses.total} au total · note moyenne ${reviews.average_rating !== null ? formatRating(reviews.average_rating) : '—'}`}
        />
        <StatCard
          icon="book-open"
          label="Inscriptions"
          value={enrollments.total}
          detail={`${enrollments.completed} terminée(s) · ${enrollments.completion_rate} % de complétion`}
          tone="success"
        />
        {/* Carte cliquable : mène directement à la file de validation */}
        <Link to="/admin/courses" className="rounded-xl transition-transform duration-150 hover:-translate-y-0.5" aria-label={`${courses.pending} formation(s) en attente de validation : examiner`}>
          <StatCard icon="clock" label="En attente de validation" value={courses.pending} detail="Cliquez pour examiner" tone="warning" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard title="Inscriptions par mois" description="Sur les 6 derniers mois." isEmpty={stats.enrollments_per_month.every((m) => m.count === 0)}>
            <MonthlyChart data={stats.enrollments_per_month} name="Inscriptions" />
          </ChartCard>
        </div>
        <RecentActivity items={stats.recent_activity} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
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

/** Liste des derniers événements : comptes, inscriptions, avis, envois en validation. */
function RecentActivity({ items }) {
  return (
    <section className="card p-5" aria-labelledby="activity-title">
      <h2 id="activity-title" className="font-bold">
        Activité récente
      </h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Aucune activité pour le moment.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((item, index) => {
            const style = ACTIVITY_STYLES[item.type]
            return (
              <li key={`${item.type}-${index}`} className="flex gap-3">
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${style.className}`}>
                  <Icon name={style.icon} className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm leading-snug">{item.text}</p>
                  <p className="mt-0.5 text-xs text-muted">{timeAgo(item.date)}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
