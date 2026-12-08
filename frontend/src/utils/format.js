// Libellés français des valeurs envoyées par l'API (qui sont en anglais)

export const LEVELS = {
  beginner: 'Débutant',
  intermediate: 'Intermédiaire',
  advanced: 'Avancé',
}

export const ROLES = {
  admin: 'Administrateur',
  instructor: 'Formateur',
  student: 'Étudiant',
}

// Statut d'une formation : libellé + couleurs du badge
export const STATUSES = {
  draft: { label: 'Brouillon', className: 'bg-stone-100 text-stone-700' },
  pending: { label: 'En attente', className: 'bg-warning-soft text-warning' },
  published: { label: 'Publiée', className: 'bg-success-soft text-success' },
  rejected: { label: 'Refusée', className: 'bg-danger-soft text-danger' },
}

/** 95 -> "1 h 35", 120 -> "2 h", 45 -> "45 min" */
export function formatDuration(minutes) {
  if (!minutes) return '—'
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest.toString().padStart(2, '0')}`
}

/** "2026-12-05T10:00:00+00:00" -> "5 décembre 2026" */
export function formatDate(isoDate) {
  if (!isoDate) return '—'
  return new Date(isoDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** 4.25 -> "4,3" (virgule française) */
export function formatRating(rating) {
  if (rating === null || rating === undefined) return null
  return Number(rating).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

/** 1 -> "1 leçon", 3 -> "3 leçons" */
export function plural(count, singular, pluralWord) {
  return `${count} ${count > 1 ? pluralWord : singular}`
}

/** "Sara Idrissi" -> "SI" (pour les avatars) */
export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

/**
 * Lien YouTube -> adresse à mettre dans une <iframe>.
 * "https://www.youtube.com/watch?v=abcdefghijk" ou "https://youtu.be/abcdefghijk"
 *   -> "https://www.youtube-nocookie.com/embed/abcdefghijk"
 * (un identifiant de vidéo YouTube fait toujours 11 caractères)
 */
export function youtubeEmbedUrl(url) {
  const match = url?.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null
}

// ---------- Erreurs renvoyées par l'API ----------

/** Message général d'une erreur axios, en français. */
export function getErrorMessage(error) {
  if (!error.response) {
    return 'Impossible de contacter le serveur. Vérifiez que l’API Laravel est démarrée.'
  }
  return error.response.data?.message || 'Une erreur est survenue. Veuillez réessayer.'
}

/**
 * Erreurs de validation (422) champ par champ :
 * { errors: { email: ["Le champ e-mail est obligatoire."] } }  ->  { email: "Le champ e-mail est obligatoire." }
 */
export function getFieldErrors(error) {
  const errors = error.response?.data?.errors || {}
  const result = {}
  for (const field in errors) {
    result[field] = errors[field][0] // on garde le premier message de chaque champ
  }
  return result
}

/** Page d'accueil de chaque rôle (après connexion). */
export function homePathFor(user) {
  if (!user) return '/'
  if (user.role === 'admin') return '/admin'
  if (user.role === 'instructor') return '/instructor'
  return '/student'
}

/** "2026-12-05T10:00:00Z" -> "il y a 3 jours" (dates récentes du tableau de bord). */
export function timeAgo(isoDate) {
  if (!isoDate) return '—'
  const seconds = Math.round((new Date(isoDate).getTime() - Date.now()) / 1000)
  // Intl.RelativeTimeFormat : formatage des durées relatives fourni par le navigateur, en français
  const formatter = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return formatter.format(Math.round(seconds / size), unit)
  }
  return 'à l’instant'
}
