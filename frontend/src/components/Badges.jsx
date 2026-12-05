import { LEVELS, ROLES, STATUSES } from '../utils/format'

/** Niveau d'une formation : Débutant / Intermédiaire / Avancé. */
export function LevelBadge({ level }) {
  return <span className="badge bg-slate-100 text-slate-700">{LEVELS[level]}</span>
}

/** Statut d'une formation (couleur + texte, jamais la couleur seule). */
export function StatusBadge({ status }) {
  const info = STATUSES[status]
  return <span className={`badge ${info.className}`}>{info.label}</span>
}

/** Rôle d'un utilisateur. */
export function RoleBadge({ role }) {
  const colors = {
    admin: 'bg-accent-soft text-accent',
    instructor: 'bg-primary-soft text-primary',
    student: 'bg-slate-100 text-slate-700',
  }
  return <span className={`badge ${colors[role]}`}>{ROLES[role]}</span>
}
