/** Barre de progression accessible (role="progressbar"). */
export default function ProgressBar({ percent, showLabel = true, className = '' }) {
  const done = percent >= 100
  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-1.5 flex justify-between text-xs font-medium">
          <span className="text-muted">Progression</span>
          <span className={done ? 'text-success' : 'text-foreground'}>{percent} %</span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progression de la formation"
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${done ? 'bg-success' : 'bg-primary'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
