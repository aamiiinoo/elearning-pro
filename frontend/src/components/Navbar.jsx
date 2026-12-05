import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { ROLES, homePathFor, initials } from '../utils/format'
import Icon from './Icon'
import Logo from './Logo'

/**
 * Barre de navigation des pages publiques (accueil, catalogue, détail, leçon...).
 * Les menus propres à chaque rôle sont dans la sidebar de son espace (DashboardLayout).
 */
const LINKS = [
  { to: '/', label: 'Accueil', end: true }, // end: true = actif seulement sur l'URL exacte
  { to: '/courses', label: 'Catalogue' },
]

// Lien actif = texte foncé + petit trait teal en dessous (pseudo-élément "after")
function linkClass({ isActive }) {
  return `relative px-3 py-2 text-sm font-semibold transition-colors duration-150 after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:rounded-full ${
    isActive ? 'text-foreground after:bg-primary' : 'text-muted after:bg-transparent hover:text-foreground'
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

  // Recherche rapide : envoie vers le catalogue avec ?q=...
  function handleSearch(event) {
    event.preventDefault()
    const q = new FormData(event.target).get('q').trim()
    event.target.reset()
    closeMenus()
    navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <nav className="container-page flex h-18 items-center justify-between gap-4" aria-label="Navigation principale">
        <Logo onClick={closeMenus} />

        {/* Liens (ordinateur) */}
        <div className="hidden items-center gap-2 md:flex">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Recherche en « pilule » (grand écran) */}
          <form onSubmit={handleSearch} role="search" className="relative hidden lg:block">
            <label htmlFor="nav-search" className="sr-only">
              Rechercher une formation
            </label>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
            <input
              id="nav-search"
              name="q"
              type="search"
              placeholder="Rechercher une formation"
              className="h-10 w-60 rounded-full border border-border bg-white pr-4 pl-10 text-sm placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </form>

          {user ? (
            <>
              <Link to={homePathFor(user)} className="btn btn-primary hidden rounded-full sm:inline-flex">
                <Icon name="dashboard" className="size-4" /> Mon espace
              </Link>

              {/* Menu du compte */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex cursor-pointer items-center gap-1 rounded-full p-1 transition-colors duration-150 hover:bg-slate-100"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Menu du compte de ${user.name}`}
                >
                  <span className="flex size-9 items-center justify-center rounded-full bg-ink text-xs font-bold text-white">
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
            </>
          ) : (
            // Visiteur : boutons de connexion / inscription
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn btn-ghost">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary rounded-full px-5">
                S’inscrire
              </Link>
            </div>
          )}

          {/* Bouton du menu mobile */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="btn btn-ghost px-2 md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            <Icon name={mobileOpen ? 'x' : 'menu'} className="size-6" />
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-border bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <form onSubmit={handleSearch} role="search" className="relative mb-2">
              <label htmlFor="mobile-search" className="sr-only">
                Rechercher une formation
              </label>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input id="mobile-search" name="q" type="search" placeholder="Rechercher une formation" className="input pl-9" />
            </form>
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-slate-100" onClick={closeMenus}>
                {link.label}
              </NavLink>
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
                  S’inscrire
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
    <Link to={to} onClick={onClick} role="menuitem" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100">
      <Icon name={icon} className="size-4 text-muted" /> {children}
    </Link>
  )
}
