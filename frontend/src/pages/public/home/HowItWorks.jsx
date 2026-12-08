import Highlight from '../../../components/Highlight'
import Icon from '../../../components/Icon'
import Reveal from '../../../components/Reveal'

// Les 3 étapes, qui correspondent à de vraies fonctionnalités de la plateforme
const STEPS = [
  {
    icon: 'user-plus',
    title: 'Créer un compte',
    text: 'Inscription gratuite en une minute, comme étudiant ou comme formateur.',
  },
  {
    icon: 'search',
    title: 'Choisir une formation',
    text: 'Parcourez le catalogue par catégorie ou par niveau et inscrivez-vous en un clic.',
  },
  {
    icon: 'trending-up',
    title: 'Apprendre et suivre sa progression',
    text: 'Lisez les leçons, regardez les vidéos, cochez-les : votre progression est enregistrée.',
  },
]

/** Bloc vert foncé arrondi « Comment ça marche ? » (cible du lien /#comment-ca-marche). */
export default function HowItWorks() {
  return (
    <section id="comment-ca-marche" className="container-page scroll-mt-24 pt-24">
      <Reveal className="rounded-[2.5rem] bg-primary px-6 py-14 text-background sm:px-12 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="section-title text-background">
            Comment ça <Highlight tone="light">marche</Highlight> ?
          </h2>
          <p className="section-subtitle text-background/80">Trois étapes, et vous voilà en train d’apprendre.</p>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, index) => (
            // L'étape du milieu est décalée vers le bas, comme dans un parcours
            <li key={step.title} className={`text-center ${index === 1 ? 'md:mt-16' : ''}`}>
              <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-background/30 text-accent-light">
                <Icon name={step.icon} className="size-7" />
              </span>
              <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-background/70">ÉTAPE {index + 1}</p>
              <h3 className="mt-2 font-display text-2xl font-light">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-background/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  )
}
