import { Link } from 'react-router'
import ArrowDot from '../../../components/ArrowDot'
import Highlight from '../../../components/Highlight'
import Reveal from '../../../components/Reveal'
import { homePathFor } from '../../../utils/format'
import photoGroupe from '../../../assets/photos/groupe-etudiants.webp'

/** Appel à l'action final (bloc vert) : catalogue + devenir formateur (ou « Mon espace » si connecté). */
export default function CallToAction({ user }) {
  return (
    <section className="container-page pt-24">
      <Reveal className="grid items-center gap-10 overflow-hidden rounded-[2.5rem] bg-forest p-8 text-background sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:p-16">
        <div>
          <h2 className="section-title text-background">
            Commencez à apprendre <Highlight tone="light">aujourd’hui</Highlight>
          </h2>
          <p className="section-subtitle max-w-lg text-background/80">
            Choisissez une formation dans le catalogue, ou partagez votre savoir en créant vos propres formations.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/courses" className="btn btn-primary btn-lg">
              Voir le catalogue <ArrowDot />
            </Link>
            {user ? (
              <Link to={homePathFor(user)} className="btn btn-lg border border-background/40 pr-6 text-background hover:bg-white/10">
                Accéder à mon espace
              </Link>
            ) : (
              <Link to="/register" className="btn btn-lg border border-background/40 pr-6 text-background hover:bg-white/10">
                Devenir formateur
              </Link>
            )}
          </div>
        </div>
        <img
          src={photoGroupe}
          alt="Un groupe d’étudiants rit devant un ordinateur portable"
          loading="lazy"
          className="h-72 w-full rounded-3xl object-cover lg:h-80"
        />
      </Reveal>
    </section>
  )
}
