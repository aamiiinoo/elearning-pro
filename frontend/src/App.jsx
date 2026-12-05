import { Route, Routes } from 'react-router'
import GuestRoute from './components/GuestRoute'
import MainLayout from './layouts/MainLayout'
import CatalogPage from './pages/public/CatalogPage'
import CourseDetailPage from './pages/public/CourseDetailPage'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import NotFoundPage from './pages/public/NotFoundPage'
import RegisterPage from './pages/public/RegisterPage'

/** Table des routes de l'application. */
export default function App() {
  return (
    <Routes>
      {/* Toutes les pages partagent le même layout (navbar + footer) */}
      <Route element={<MainLayout />}>
        {/* ----- Pages publiques ----- */}
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CatalogPage />} />
        <Route path="/courses/:slug" element={<CourseDetailPage />} />

        {/* ----- Réservées aux visiteurs non connectés ----- */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Toute autre URL : page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
