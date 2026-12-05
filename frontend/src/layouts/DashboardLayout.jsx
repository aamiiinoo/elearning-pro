import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { PageLoader } from '../components/Feedback'
import Icon from '../components/Icon'
import Logo from '../components/Logo'
import Sidebar from '../components/Sidebar'

/**
 * Mise en page des espaces connectés (étudiant, formateur, admin) :
 * - ordinateur (lg) : sidebar fixe à gauche, contenu à droite ;
 * - mobile/tablette : barre en haut avec un bouton qui ouvre la sidebar en « tiroir ».
 */
export default function DashboardLayout() {
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  // À chaque changement de page, on remonte en haut
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Échap ferme le tiroir (accessibilité clavier)
  useEffect(() => {
    if (!drawerOpen) return
    function handleKey(event) {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [drawerOpen])

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>

      {/* Sidebar fixe (ordinateur) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-white lg:block">
        <Sidebar />
      </aside>

      {/* Barre du haut (mobile et tablette) */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-white px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="btn btn-ghost px-2"
          aria-label="Ouvrir le menu"
          aria-expanded={drawerOpen}
          aria-controls="dashboard-drawer"
        >
          <Icon name="menu" className="size-6" />
        </button>
        <Logo />
      </header>

      {/* Tiroir (mobile et tablette) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          {/* Fond sombre : un clic ferme le tiroir */}
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawerOpen(false)} />
          <aside id="dashboard-drawer" className="relative h-full w-72 max-w-[85%] bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="btn btn-ghost absolute top-4 right-3 px-2"
              aria-label="Fermer le menu"
            >
              <Icon name="x" className="size-5" />
            </button>
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      {/* Contenu de la page */}
      <main id="main" className="lg:pl-64">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
