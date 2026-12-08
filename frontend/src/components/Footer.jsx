import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'
import { homePathFor } from '../utils/format'
import Icon from './Icon'
import Logo from './Logo'

// Calculée une seule fois au chargement (et pas à chaque rendu du component)
const YEAR = new Date().getFullYear()

// Lien du dépôt GitHub du projet (code source public)
const REPO_URL = 'https://github.com/aamiiinoo/elearning-pro'

/**
 * Pied de page vert profond : phrase d'accroche, navigation, contact,
 * puis le nom « E-Learning » en très grand, coupé par le bas de la page.
 */
export default function Footer() {
  const { user } = useAuth()

  return (
    <footer className="mt-24 overflow-hidden bg-forest text-background">
      <div className="container-page grid gap-12 pt-16 pb-10 lg:grid-cols-[1.4fr_1fr_1fr]">
        {/* Accroche */}
        <div>
          <Logo tone="light" />
          <p className="mt-6 max-w-md font-display text-2xl leading-snug font-light">
            Des formations vérifiées, suivies leçon après leçon, pour progresser à votre rythme.
          </p>
        </div>

        {/* Navigation */}
        <nav aria-label="Liens du pied de page">
          <h2 className="text-sm font-semibold tracking-widest text-background/70 uppercase">Navigation</h2>
          <ul className="mt-4 space-y-2 font-display text-xl font-light">
            <FooterLink to="/">Accueil</FooterLink>
            <FooterLink to="/courses">Catalogue</FooterLink>
            <FooterLink to="/#comment-ca-marche">Comment ça marche</FooterLink>
            <FooterLink to="/#faq">Questions fréquentes</FooterLink>
            {user ? (
              <FooterLink to={homePathFor(user)}>Mon espace</FooterLink>
            ) : (
              <FooterLink to="/register">Devenir formateur</FooterLink>
            )}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h2 className="text-sm font-semibold tracking-widest text-background/70 uppercase">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-background/85">
            <li>
              <a href="mailto:contact@elearning.test" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                <Icon name="mail" className="size-4" /> contact@elearning.test
              </a>
            </li>
            <li>
              <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                <Icon name="code" className="size-4" /> Code source sur GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-col justify-between gap-2 border-t border-white/15 py-6 text-xs text-background/70 sm:flex-row">
        <p>© {YEAR} E-Learning — projet de formation full-stack (Laravel + React)</p>
        <p>Photos : Unsplash</p>
      </div>

      {/* Le nom en très grand, en contour, coupé par le bas (décoratif) */}
      <p
        aria-hidden="true"
        className="-mb-[0.32em] text-center font-display text-[19vw] leading-none font-light tracking-tight whitespace-nowrap text-transparent select-none [-webkit-text-stroke:1.5px_rgb(246_242_234/0.35)]"
      >
        E-Learning
      </p>
    </footer>
  )
}

/** Un lien de la navigation du pied de page. */
function FooterLink({ to, children }) {
  return (
    <li>
      <Link to={to} className="transition-colors duration-150 hover:text-accent-light">
        {children}
      </Link>
    </li>
  )
}
