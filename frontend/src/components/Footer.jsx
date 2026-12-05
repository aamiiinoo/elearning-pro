import { Link } from 'react-router'
import Logo from './Logo'

// Calculée une seule fois au chargement (et pas à chaque rendu du component)
const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-white">
      <div className="container-page flex flex-col items-center justify-between gap-4 py-8 text-center text-sm text-muted lg:flex-row lg:text-left">
        <Logo />
        <nav className="flex gap-6" aria-label="Liens du pied de page">
          <Link to="/courses" className="hover:text-foreground">
            Catalogue
          </Link>
          <Link to="/register" className="hover:text-foreground">
            Devenir formateur
          </Link>
        </nav>
        <p>© {YEAR} E-Learning Pro — projet de formation full-stack</p>
      </div>
    </footer>
  )
}
