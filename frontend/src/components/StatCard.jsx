import Icon from './Icon'

// Couleurs possibles de l'icône (classes complètes pour que Tailwind les détecte)
const TONES = {
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
}

/** Carte de statistique : icône, grand nombre, libellé et détail facultatif. */
export default function StatCard({ icon, label, value, detail, tone = 'primary' }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span className={`flex size-9 items-center justify-center rounded-lg ${TONES[tone]}`}>
          <Icon name={icon} className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-xs text-muted">{detail}</p>}
    </div>
  )
}
