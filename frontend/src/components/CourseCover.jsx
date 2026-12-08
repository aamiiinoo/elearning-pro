// Dégradés utilisés quand une formation n'a pas d'image.
// (Classes écrites en entier : Tailwind ne détecte que les classes présentes telles quelles dans le code.)
const GRADIENTS = [
  // Teintes du design system : vert sapin, orange brûlé, ocre, sauge
  'from-primary to-emerald-700',
  'from-accent to-accent-bright',
  'from-forest to-primary',
  'from-amber-700 to-sun',
  'from-primary to-accent-bright',
  'from-stone-600 to-stone-400',
  'from-emerald-800 to-emerald-500',
]

/**
 * Couverture d'une formation : l'image si elle existe,
 * sinon un dégradé de couleur avec l'initiale du titre.
 */
export default function CourseCover({ course, className = '', size = 'text-5xl' }) {
  if (course.cover_url) {
    return (
      <img
        src={course.cover_url}
        alt=""
        loading="lazy"
        className={`aspect-video w-full object-cover ${className}`}
      />
    )
  }

  // L'id choisit toujours le même dégradé pour une formation donnée
  const gradient = GRADIENTS[course.id % GRADIENTS.length]

  return (
    <div
      className={`flex aspect-video w-full items-center justify-center bg-linear-to-br ${gradient} ${className}`}
      aria-hidden="true"
    >
      <span className={`${size} font-display font-medium text-white/90 italic drop-shadow-sm`}>
        {course.title.charAt(0).toUpperCase()}
      </span>
    </div>
  )
}
