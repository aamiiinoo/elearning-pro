import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { ROLES, initials } from '../utils/format'
import Icon from './Icon'
import Logo from './Logo'

// Liens du menu selon le rôle ("end: true" = actif seulement sur l'URL exacte)
const LINKS = {
  guest: [
    { to: '/', label: 'Accueil', end: true },
    { to: '/courses', label: 'Catalogue' },
  ],
  student: [
    { to: '/courses', label: 'Catalogue' },
    { to: '/my-courses', label: 'Mes formations' },
  ],
  instructor: [
    { to: '/instructor', label: 'Tableau de bord', end: true },
    { to: '/instructor/courses', label: 'Mes formations' },
    { to: '/courses', label: 'Catalogue' },
  ],
  admin: [
    { to: '/admin', label: 'Tableau de bord', end: true },
    { to: '/admin/courses', label: 'Validation' },
    { to: '/admin/users', label: 'Utilisateurs' },
    { to: '/admin/categories', label: 'Catégories' },
    { to: '/courses', label: 'Catalogue' },
  ],
}

// Classes d'un lien selon qu'il est actif (page courante) ou non
function linkClass({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
    isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-slate-100 hover:text-foreground'
  }`
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false) // menu mobile ouvert ?
  const [userMenuOpen, setUserMenuOpen] = useState(false) // menu du compte ouvert ?
  const userMenuRef = useRef(null)

  const links = LINKS[user?.role ?? 'guest']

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

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Navigation principale">
        <Logo onClick={closeMenus} />

        {/* Liens (ordinateur) */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            // Menu du compte
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 transition-colors duration-150 hover:bg-slate-100"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="hidden text-left text-sm leading-tight lg:block">
                  <span className="block font-semibold">{user.name}</span>
                  <span className="block text-xs text-muted">{ROLES[user.role]}</span>
                </span>
                <Icon name="chevron-down" className="hidden size-4 text-muted sm:block" />
              </button>

              {userMenuOpen && (
                <div className="card absolute right-0 mt-2 w-56 p-1.5 shadow-lg" role="menu">
                  <div className="border-b border-border px-3 py-2 lg:hidden">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-muted">{ROLES[user.role]}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={closeMenus}
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    <Icon name="user" className="size-4 text-muted" /> Mon profil
                  </Link>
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
          ) : (
            // Visiteur : boutons de connexion / inscription
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn btn-ghost">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary">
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
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass} onClick={closeMenus}>
                {link.label}
              </NavLink>
            ))}
            {!user && (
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
