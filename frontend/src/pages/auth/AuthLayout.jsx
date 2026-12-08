import Highlight from '../../components/Highlight'
import Icon from '../../components/Icon'
import photoEtudiants from '../../assets/photos/etudiants-projet.webp'

// Avantages réels de la plateforme, rappelés à côté du formulaire
const BENEFITS = ['Formations vérifiées par un administrateur', 'Progression enregistrée leçon après leçon', 'Gratuit, sans abonnement']

/**
 * Mise en page commune aux pages Connexion et Inscription :
 * à gauche, une photo sous un voile vert avec une phrase d'accroche (grand écran seulement),
 * à droite, le titre et le formulaire (children).
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="container-page grid items-stretch gap-10 py-8 lg:grid-cols-2 lg:py-12">
      {/* Panneau photo + accroche (décoratif : caché sur mobile) */}
      <aside className="relative hidden min-h-[40rem] overflow-hidden rounded-[2.5rem] lg:block">
        <img src={photoEtudiants} alt="Des étudiants travaillent ensemble sur un projet autour d’un ordinateur" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-forest via-forest/70 to-forest/10" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-background">
          <p className="font-display text-4xl leading-tight font-light">
            Apprenez à votre rythme, <Highlight tone="light">progressez</Highlight> pour de vrai.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-background/90">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-accent-light text-forest">
                  <Icon name="check" className="size-3.5" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Titre + formulaire */}
      <div className="flex flex-col justify-center">
        <div className="mx-auto w-full max-w-lg">
          <h1 className="section-title">{title}</h1>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
