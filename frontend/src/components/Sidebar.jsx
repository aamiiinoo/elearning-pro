import { NavLink, useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { ROLES, initials } from '../utils/format'
import Icon from './Icon'
import Logo from './Logo'

// Menu de chaque espace ("end: true" = lien actif seulement sur l'URL exacte)
const MENUS = {
  student: {
    title: 'Espace étudiant',
    links: [
      { to: '/student', label: 'Tableau de bord', icon: 'dashboard', end: true },
      { to: '/my-courses', label: 'Mes formations', icon: 'book-open' },
      { to: '/courses', label: 'Catalogue', icon: 'compass' },
      { to: '/profile', label: 'Mon profil', icon: 'user' },
    ],
  },
  instructor: {
    title: 'Espace formateur',
    links: [
      { to: '/instructor', label: 'Tableau de bord', icon: 'dashboard', end: true },
      { to: '/instructor/courses', label: 'Mes formations', icon: 'library' },
      { to: '/profile', label: 'Mon profil', icon: 'user' },
    ],
  },
  admin: {
    title: 'Administration',
    links: [
      { to: '/admin', label: 'Tableau de bord', icon: 'dashboard', end: true },
      { to: '/admin/courses', label: 'Validation des formations', icon: 'shield-check' },
      { to: '/admin/users', label: 'Utilisateurs', icon: 'users' },
      { to: '/admin/categories', label: 'Catégories', icon: 'tag' },
      { to: '/profile', label: 'Mon profil', icon: 'user' },
    ],
  },
}

function linkClass({ isActive }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors duration-150 ${
    isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-slate-100 hover:text-foreground'
  }`
}

/**
 * Barre latérale d'un espace (étudiant, formateur ou admin).
 * onNavigate : appelé après un clic sur un lien (sert à fermer le tiroir sur mobile).
 */
export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const menu = MENUS[user.role]

  async function handleLogout() {
    onNavigate?.()
    await logout()
    toast.success('Vous êtes déconnecté. À bientôt !')
    navigate('/')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-18 shrink-0 items-center border-b border-border px-5">
        <Logo onClick={onNavigate} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label={menu.title}>
        <p className="px-3 text-xs font-bold tracking-wider text-muted uppercase">{menu.title}</p>
        <ul className="mt-3 space-y-1">
          {menu.links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={linkClass} onClick={onNavigate}>
                <Icon name={link.icon} className="size-5 shrink-0" />
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-border pt-5">
          <NavLink to="/" end className={linkClass} onClick={onNavigate}>
            <Icon name="arrow-left" className="size-5 shrink-0" />
            Retour au site
          </NavLink>
        </div>
      </nav>

      {/* Utilisateur connecté + déconnexion */}
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-muted">{ROLES[user.role]}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost px-2 text-danger hover:bg-danger-soft hover:text-danger"
            aria-label="Se déconnecter"
            title="Se déconnecter"
          >
            <Icon name="log-out" className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
