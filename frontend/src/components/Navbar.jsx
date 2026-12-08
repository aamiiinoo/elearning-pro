import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { ROLES, homePathFor, initials } from '../utils/format'
import ArrowDot from './ArrowDot'
import Icon from './Icon'
import Logo from './Logo'

/**
 * Barre de navigation des pages publiques (accueil, catalogue, détail, leçon...).
 * Logo à gauche ; à droite, une « pilule » vert sapin avec les liens et un bouton orange.
 * Les menus propres à chaque rôle sont dans la sidebar de son espace (DashboardLayout).
 */
const LINKS = [
  { to: '/', label: 'Accueil', end: true }, // end: true = actif seulement sur l'URL exacte
  { to: '/courses', label: 'Catalogue' },
  // Ancres vers des sections de l'accueil (MainLayout fait défiler jusqu'à la section)
  { to: '/#comment-ca-marche', label: 'Comment ça marche', anchor: true },
  { to: '/#faq', label: 'FAQ', anchor: true },
]

// Lien dans la pilule verte : le lien actif a un fond légèrement plus clair
function pillLinkClass({ isActive }) {
  return `rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 ${
    isActive ? 'bg-white/15 text-white' : 'text-background/85 hover:bg-white/10 hover:text-white'
  }`
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false) // menu mobile ouvert ?
  const [userMenuOpen, setUserMenuOpen] = useState(false) // menu du compte ouvert ?
  const userMenuRef = useRef(null)

  // Ferme le menu du compte quand on clique ailleurs ou qu'on appuie sur Échap
  useEffect(() => {
    if (!userMenuOpen) return
    function handleClick(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserMenuOpen(false)
    }
    function handleKey(event) {
      if (event.key === 'Escape') setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [userMenuOpen])

  function closeMenus() {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }

  async function handleLogout() {
    closeMenus()
    await logout()
    toast.success('Vous êtes déconnecté. À bientôt !')
    navigate('/')
  }

  // Recherche rapide (menu mobile) : envoie vers le catalogue avec ?q=...
  function handleSearch(event) {
    event.preventDefault()
    const q = new FormData(event.target).get('q').trim()
    event.target.reset()
    closeMenus()
    navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses')
  }

  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur">
      <nav className="container-page flex h-20 items-center justify-between gap-4" aria-label="Navigation principale">
        <Logo onClick={closeMenus} />

        <div className="flex items-center gap-2">
          {/* Pilule vert sapin : liens + bouton d'action (ordinateur et tablette) */}
          <div className="hidden items-center gap-1 rounded-full bg-primary p-1.5 pl-2 shadow-lg shadow-primary/15 lg:flex">
            {LINKS.map((link) =>
              link.anchor ? (
                // Une ancre n'est jamais « active » : on utilise un simple Link
                <Link key={link.to} to={link.to} className={pillLinkClass({ isActive: false })}>
                  {link.label}
                </Link>
              ) : (
                <NavLink key={link.to} to={link.to} end={link.end} className={pillLinkClass}>
                  {link.label}
                </NavLink>
              ),
            )}

            {user ? (
              <Link to={homePathFor(user)} className="btn btn-primary ml-1 pr-1.5">
                Mon espace <ArrowDot className="size-7" />
              </Link>
            ) : (
              <>
                <NavLink to="/login" className={pillLinkClass}>
                  Connexion
                </NavLink>
                <Link to="/register" className="btn btn-primary ml-1 pr-1.5">
                  Commencer <ArrowDot className="size-7" />
                </Link>
              </>
            )}
          </div>

          {/* Menu du compte (utilisateur connecté) */}
          {user && (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex cursor-pointer items-center gap-1 rounded-full p-1 transition-colors duration-150 hover:bg-primary-soft"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label={`Menu du compte de ${user.name}`}
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
                  {initials(user.name)}
                </span>
                <Icon name="chevron-down" className="hidden size-4 text-muted sm:block" />
              </button>

              {userMenuOpen && (
                <div className="card absolute right-0 mt-2 w-60 p-1.5 shadow-lg" role="menu">
                  <div className="border-b border-border px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-muted">{ROLES[user.role]}</p>
                  </div>
                  <MenuLink to={homePathFor(user)} icon="dashboard" onClick={closeMenus}>
                    Mon espace
                  </MenuLink>
                  <MenuLink to="/profile" icon="user" onClick={closeMenus}>
                    Mon profil
                  </MenuLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    role="menuitem"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-danger-soft"
                  >
                    <Icon name="log-out" className="size-4" /> Se déconnecter
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Bouton du menu mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="btn btn-dark px-2.5 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} className="size-5" />
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-border bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <form onSubmit={handleSearch} role="search" className="relative mb-2">
              <label htmlFor="mobile-search" className="sr-only">
                Rechercher une formation
              </label>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input id="mobile-search" name="q" type="search" placeholder="Rechercher une formation" className="input pl-9" />
            </form>
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-primary-soft" onClick={closeMenus}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <Link to={homePathFor(user)} onClick={closeMenus} className="btn btn-primary mt-2">
                <Icon name="dashboard" className="size-4" /> Mon espace
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                <Link to="/login" onClick={closeMenus} className="btn btn-secondary">
                  Connexion
                </Link>
                <Link to="/register" onClick={closeMenus} className="btn btn-primary">
                  Commencer
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

/** Un lien du menu du compte. */
function MenuLink({ to, icon, onClick, children }) {
  return (
    <Link to={to} onClick={onClick} role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-primary-soft">
      <Icon name={icon} className="size-4 text-muted" /> {children}
    </Link>
  )
}
