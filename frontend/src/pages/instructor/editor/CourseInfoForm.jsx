import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../../../api/axios'
import { Spinner } from '../../../components/Feedback'
import { LEVELS, getErrorMessage, getFieldErrors } from '../../../utils/format'

/**
 * Informations générales d'une formation (titre, description, catégorie, niveau).
 * - course = null : création (POST /instructor/courses)
 * - course = {...} : modification (PUT /instructor/courses/{id})
 * onSaved(courseRenvoyéParLApi) est appelé après l'enregistrement.
 */
export default function CourseInfoForm({ course, categories, locked = false, onSaved }) {
  const [form, setForm] = useState({
    title: course?.title ?? '',
    description: course?.description ?? '',
    category_id: course?.category?.id ?? '',
    level: course?.level ?? 'beginner',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  function updateField(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      const response = course
        ? await api.put(`/instructor/courses/${course.id}`, form)
        : await api.post('/instructor/courses', form)
      toast.success(response.data.message)
      onSaved(response.data.data)
    } catch (error) {
      setErrors(getFieldErrors(error))
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  function fieldError(name) {
    return errors[name] ? (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* fieldset disabled : désactive tous les champs d'un coup quand la formation est en validation */}
      <fieldset disabled={locked} className="space-y-5">
        <div>
          <label htmlFor="title" className="label">
            Titre de la formation <span className="text-danger">*</span>
          </label>
          <input
            id="title"
            value={form.title}
            maxLength={255}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="Ex. Les bases du HTML et du CSS"
            className={`input ${errors.title ? 'input-error' : ''}`}
            aria-describedby={errors.title ? 'title-error' : undefined}
          />
          {fieldError('title')}
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description <span className="text-danger">*</span>
          </label>
          <textarea
            id="description"
            rows={6}
            maxLength={5000}
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="Ce que les étudiants vont apprendre, les prérequis, à qui s’adresse la formation…"
            className={`input ${errors.description ? 'input-error' : ''}`}
            aria-describedby="description-help"
          />
          <p id="description-help" className="mt-1 text-xs text-muted">
            Entre 20 et 5000 caractères ({form.description.length} actuellement).
          </p>
          {fieldError('description')}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="category_id" className="label">
              Catégorie <span className="text-danger">*</span>
            </label>
            <select
              id="category_id"
              value={form.category_id}
              onChange={(event) => updateField('category_id', Number(event.target.value) || '')}
              className={`input ${errors.category_id ? 'input-error' : ''}`}
            >
              <option value="">Choisir une catégorie</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {fieldError('category_id')}
          </div>

          <div>
            <label htmlFor="level" className="label">
              Niveau <span className="text-danger">*</span>
            </label>
            <select id="level" value={form.level} onChange={(event) => updateField('level', event.target.value)} className="input">
              {Object.entries(LEVELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {fieldError('level')}
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving && <Spinner />}
            {course ? 'Enregistrer les informations' : 'Créer la formation'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
