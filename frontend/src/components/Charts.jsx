import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Icon from './Icon'

// Couleurs des graphiques (reprises du design system)
const CHART_COLORS = ['#0f766e', '#f97316', '#f5b82e', '#1f2937', '#0369a1', '#65a30d']

// Style commun des infobulles
const tooltipStyle = { borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }

/** Cadre d'un graphique : titre + contenu, ou message si aucune donnée. */
export function ChartCard({ title, description, isEmpty, children }) {
  return (
    <section className="card p-5">
      <h2 className="font-bold">{title}</h2>
      {description && <p className="text-sm text-muted">{description}</p>}
      <div className="mt-4">
        {isEmpty ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 text-sm text-muted">
            <Icon name="bar-chart" className="size-8 text-slate-300" />
            Pas encore de données à afficher.
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  )
}

/** Courbe d'une valeur par mois. data = [{ label: 'déc. 2026', count: 4 }, ...] */
export function MonthlyChart({ data, name, color = CHART_COLORS[0] }) {
  // Identifiant du dégradé SVG : construit avec la couleur (ex. fill-0f766e), jamais d'espace dedans
  const gradientId = `fill-${color.slice(1)}`

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
        <defs>
          {/* Dégradé sous la courbe */}
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Area type="monotone" dataKey="count" name={name} stroke={color} strokeWidth={2} fill={`url(#${gradientId})`} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/** Anneau de répartition. data = [{ name: 'Data science', count: 2 }, ...] */
export function DonutChart({ data, name }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2} stroke="none">
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(value) => [value, name]} />
        {/* formatter : texte de la légende en couleur foncée (lisible), seule la pastille est colorée */}
        <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} formatter={(value) => <span style={{ color: '#102a28' }}>{value}</span>} />
      </PieChart>
    </ResponsiveContainer>
  )
}

/** Barres horizontales. data = [{ name: 'Formation A', value: 7 }, ...] */
export function HorizontalBarChart({ data, name, color = CHART_COLORS[0] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 48)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" width={170} tick={{ fontSize: 12, fill: '#102a28' }} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#faf8f4' }} />
        <Bar dataKey="value" name={name} fill={color} radius={[0, 6, 6, 0]} barSize={22} />
      </BarChart>
    </ResponsiveContainer>
  )
}
