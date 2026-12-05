import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import LessonPage from './pages/student/LessonPage'
import MyCoursesPage from './pages/student/MyCoursesPage'
import ProfilePage from './pages/student/ProfilePage'
import MainLayout from './layouts/MainLayout'
import CatalogPage from './pages/public/CatalogPage'
import CourseDetailPage from './pages/public/CourseDetailPage'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import NotFoundPage from './pages/public/NotFoundPage'
import RegisterPage from './pages/public/RegisterPage'

// Pages formateur et admin chargées « à la demande » (lazy) : leur code (et la bibliothèque
// de graphiques recharts) n'est téléchargé que lorsqu'on les ouvre. Les visiteurs et les
// étudiants téléchargent donc un fichier JavaScript beaucoup plus léger.
// Le <Suspense> de MainLayout affiche un chargement pendant ce téléchargement.
const InstructorDashboardPage = lazy(() => import('./pages/instructor/InstructorDashboardPage'))
const InstructorCoursesPage = lazy(() => import('./pages/instructor/InstructorCoursesPage'))
const CourseEditorPage = lazy(() => import('./pages/instructor/CourseEditorPage'))
const CourseStudentsPage = lazy(() => import('./pages/instructor/CourseStudentsPage'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'))
const AdminCoursesPage = lazy(() => import('./pages/admin/AdminCoursesPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'))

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

        {/* ----- Tout utilisateur connecté ----- */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          {/* Étudiant inscrit, formateur propriétaire ou admin : l'API vérifie les droits (LessonPolicy) */}
          <Route path="/lessons/:id" element={<LessonPage />} />
        </Route>

        {/* ----- Espace étudiant ----- */}
        <Route element={<ProtectedRoute roles={['student']} />}>
          <Route path="/my-courses" element={<MyCoursesPage />} />
        </Route>

        {/* ----- Espace formateur ----- */}
        <Route element={<ProtectedRoute roles={['instructor']} />}>
          <Route path="/instructor" element={<InstructorDashboardPage />} />
          <Route path="/instructor/courses" element={<InstructorCoursesPage />} />
          <Route path="/instructor/courses/new" element={<CourseEditorPage />} />
          <Route path="/instructor/courses/:id/edit" element={<CourseEditorPage />} />
          <Route path="/instructor/courses/:id/students" element={<CourseStudentsPage />} />
        </Route>

        {/* ----- Espace administrateur ----- */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/courses" element={<AdminCoursesPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        </Route>

        {/* Toute autre URL : page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
