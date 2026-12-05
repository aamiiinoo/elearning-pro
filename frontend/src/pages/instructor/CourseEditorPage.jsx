import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import toast from 'react-hot-toast'
import api from '../../api/axios'
import { StatusBadge } from '../../components/Badges'
import { ErrorState, PageLoader, Spinner } from '../../components/Feedback'
import Icon from '../../components/Icon'
import { useApi } from '../../hooks/useApi'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { formatDuration, getErrorMessage, plural } from '../../utils/format'
import CourseInfoForm from './editor/CourseInfoForm'
import CoverUploader from './editor/CoverUploader'
import LessonManager from './editor/LessonManager'

/**
 * Éditeur de formation.
 * - /instructor/courses/new       : création (seulement les informations générales)
 * - /instructor/courses/:id/edit  : modification complète (infos, couverture, leçons, envoi en validation)
 */
export default function CourseEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const categories = useApi('/categories')
  // Pas d'appel API pour la formation en mode création (url = null)
  const course = useApi(id ? `/instructor/courses/${id}` : null)
  const [submitting, setSubmitting] = useState(false)
  useDocumentTitle(id ? `Modifier : ${course.data?.data.title ?? 'formation'}` : 'Nouvelle formation')

  if (categories.loading || (id && course.loading && !course.data)) return <PageLoader />
  if (categories.error) return <ErrorState message={categories.error.message} onRetry={categories.reload} />
  if (course.error) {
    return (
      <div className="container-page py-16">
        <ErrorState message={course.error.message} onRetry={course.reload} />
      </div>
    )
  }

  const categoryList = categories.data.data

  // ---------- Mode création ----------
  if (!id) {
    return (
      <div className="container-page max-w-3xl py-10">
        <BackLink />
        <h1 className="mt-4 text-3xl font-bold">Nouvelle formation</h1>
        <p className="mt-2 text-muted">
          Commencez par les informations générales. Vous pourrez ensuite ajouter une image et vos leçons.
        </p>
        <section className="card mt-8 p-6">
          <CourseInfoForm
            course={null}
            categories={categoryList}
            onSaved={(created) => navigate(`/instructor/courses/${created.id}/edit`, { replace: true })}
          />
        </section>
      </div>
    )
  }

  // ---------- Mode modification ----------
  const current = course.data.data
  const canSubmit = ['draft', 'rejected'].includes(current.status) && current.lessons_count > 0

  async function handleSubmitForReview() {
    setSubmitting(true)
    try {
      const response = await api.post(`/instructor/courses/${current.id}/submit`)
      toast.success(response.data.message)
      course.reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-page max-w-4xl py-10">
      <BackLink />

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <StatusBadge status={current.status} />
            <span className="text-sm text-muted">
              {plural(current.lessons_count, 'leçon', 'leçons')} · {formatDuration(current.total_duration)}
            </span>
          </div>
          <h1 className="mt-2 text-3xl font-bold break-words">{current.title}</h1>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link to={`/courses/${current.slug}`} className="btn btn-secondary">
            <Icon name="eye" className="size-4" /> Aperçu
          </Link>
          {['draft', 'rejected'].includes(current.status) && (
            <button type="button" onClick={handleSubmitForReview} className="btn btn-accent" disabled={!canSubmit || submitting}>
              {submitting ? <Spinner /> : <Icon name="send" className="size-4" />}
              Envoyer en validation
            </button>
          )}
        </div>
      </header>

      <StatusBanner course={current} />

      <div className="mt-8 space-y-8">
        <EditorSection title="Informations générales" description="Le titre, la description, la catégorie et le niveau.">
          {/* onSaved recharge la formation : son statut peut avoir changé (retour en validation) */}
          <CourseInfoForm key={current.id} course={current} categories={categoryList} onSaved={() => course.reload()} />
        </EditorSection>

        <EditorSection title="Image de couverture" description="Elle apparaît dans le catalogue et sur la page de la formation.">
          <CoverUploader
            course={current}
            onUploaded={(coverUrl) => course.setData((previous) => ({ ...previous, data: { ...previous.data, cover_url: coverUrl } }))}
          />
        </EditorSection>

        <EditorSection title="Leçons" description="Le programme de la formation, dans l’ordre où les étudiants le suivront.">
          <LessonManager courseId={current.id} onChange={() => course.reload()} />
        </EditorSection>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/instructor/courses" className="flex w-fit items-center gap-1 text-sm text-muted hover:text-primary">
      <Icon name="arrow-left" className="size-4" /> Mes formations
    </Link>
  )
}

function EditorSection({ title, description, children }) {
  return (
    <section className="card p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-5 text-sm text-muted">{description}</p>
      {children}
    </section>
  )
}

/** Message expliquant le statut de la formation et la prochaine étape. */
function StatusBanner({ course }) {
  const banners = {
    draft: {
      className: 'border-slate-200 bg-white text-muted',
      icon: 'file-text',
      text:
        course.lessons_count > 0
          ? 'Brouillon : visible uniquement par vous. Quand elle est prête, envoyez-la en validation.'
          : 'Brouillon : ajoutez au moins une leçon pour pouvoir envoyer la formation en validation.',
    },
    pending: {
      className: 'border-warning/30 bg-warning-soft text-warning',
      icon: 'clock',
      text: 'En attente de validation par un administrateur. Vous pouvez encore la corriger : l’administrateur examinera la dernière version.',
    },
    published: {
      className: 'border-success/30 bg-success-soft text-success',
      icon: 'check-circle',
      text:
        'Publiée : la formation est visible dans le catalogue. Attention : modifier le titre, la description, la catégorie, le niveau ou les leçons la renverra en validation (les étudiants déjà inscrits gardent leur accès). Changer l’image ou l’ordre des leçons ne la renvoie pas en validation.',
    },
    rejected: {
      className: 'border-danger/30 bg-danger-soft text-danger',
      icon: 'alert-circle',
      text: 'Refusée : corrigez la formation en tenant compte du motif ci-dessous, puis renvoyez-la en validation.',
    },
  }
  const banner = banners[course.status]

  return (
    <div className={`mt-6 rounded-xl border px-4 py-3 text-sm ${banner.className}`} role="status">
      <p className="flex items-start gap-2 font-medium">
        <Icon name={banner.icon} className="mt-0.5 size-4 shrink-0" /> {banner.text}
      </p>
      {course.status === 'rejected' && course.rejection_reason && (
        <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 text-foreground">
          <span className="font-semibold">Motif du refus : </span>
          {course.rejection_reason}
        </p>
      )}
    </div>
  )
}
