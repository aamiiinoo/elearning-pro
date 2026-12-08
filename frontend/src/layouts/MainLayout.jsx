import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { PageLoader } from '../components/Feedback'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'

/** Mise en page commune à toutes les pages : barre de navigation, contenu, pied de page. */
export default function MainLayout() {
  const { pathname, hash } = useLocation()

  // À chaque changement de page, on remonte en haut (sinon on garde la position de la page précédente).
  // Si l'adresse contient une ancre (ex. /#faq), on fait défiler jusqu'à la section correspondante.
  useEffect(() => {
    if (hash) {
      // Petit délai : la page doit d'abord être affichée pour que la section existe
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50)
      return () => clearTimeout(timer)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Lien d'évitement : permet aux utilisateurs du clavier d'aller directement au contenu */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Aller au contenu
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {/* Suspense : affiche un chargement le temps de télécharger une page "lazy" (voir App.jsx) */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
