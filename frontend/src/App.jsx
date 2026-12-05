import { Route, Routes } from 'react-router'
import MainLayout from './layouts/MainLayout'
import HomePage from './pages/public/HomePage'
import NotFoundPage from './pages/public/NotFoundPage'

/** Table des routes de l'application. */
export default function App() {
  return (
    <Routes>
      {/* Toutes les pages partagent le même layout (navbar + footer) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />

        {/* Toute autre URL : page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
