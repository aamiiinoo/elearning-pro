// Dégradés utilisés quand une formation n'a pas d'image.
// (Classes écrites en entier : Tailwind ne détecte que les classes présentes telles quelles dans le code.)
const GRADIENTS = [
  'from-teal-600 to-emerald-400',
  'from-orange-600 to-amber-400',
  'from-sky-700 to-cyan-400',
  'from-indigo-600 to-violet-400',
  'from-rose-600 to-orange-400',
  'from-emerald-700 to-lime-400',
  'from-fuchsia-700 to-pink-400',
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
      <span className={`${size} font-extrabold text-white/90 drop-shadow-sm`}>
        {course.title.charAt(0).toUpperCase()}
      </span>
    </div>
  )
}
