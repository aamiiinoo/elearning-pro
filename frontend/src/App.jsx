import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import DashboardLayout from './layouts/DashboardLayout'
import MainLayout from './layouts/MainLayout'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import CatalogPage from './pages/public/CatalogPage'
import CourseDetailPage from './pages/public/CourseDetailPage'
import HomePage from './pages/public/HomePage'
import NotFoundPage from './pages/public/NotFoundPage'
import LessonPage from './pages/student/LessonPage'
import MyCoursesPage from './pages/student/MyCoursesPage'
import ProfilePage from './pages/student/ProfilePage'
import StudentDashboardPage from './pages/student/StudentDashboardPage'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'

// Pages formateur et admin chargées « à la demande » (lazy) : leur code (et la bibliothèque
// de graphiques recharts) n'est téléchargé que lorsqu'on les ouvre. Les visiteurs et les
// étudiants téléchargent donc un fichier JavaScript beaucoup plus léger.
// Le <Suspense> des layouts affiche un chargement pendant ce téléchargement.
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
      {/* ===== Site public : navbar + footer ===== */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/courses" element={<CatalogPage />} />
        <Route path="/courses/:slug" element={<CourseDetailPage />} />

        {/* Réservées aux visiteurs non connectés */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Lecteur de leçon : étudiant inscrit, formateur propriétaire ou admin (l'API vérifie avec LessonPolicy) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/lessons/:id" element={<LessonPage />} />
        </Route>

        {/* Toute autre URL : page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* ===== Espaces connectés : sidebar selon le rôle ===== */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* Tous les rôles */}
          <Route path="/profile" element={<ProfilePage />} />

          {/* Espace étudiant */}
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/student" element={<StudentDashboardPage />} />
            <Route path="/my-courses" element={<MyCoursesPage />} />
          </Route>

          {/* Espace formateur */}
          <Route element={<ProtectedRoute roles={['instructor']} />}>
            <Route path="/instructor" element={<InstructorDashboardPage />} />
            <Route path="/instructor/courses" element={<InstructorCoursesPage />} />
            <Route path="/instructor/courses/new" element={<CourseEditorPage />} />
            <Route path="/instructor/courses/:id/edit" element={<CourseEditorPage />} />
            <Route path="/instructor/courses/:id/students" element={<CourseStudentsPage />} />
          </Route>

          {/* Espace administrateur */}
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/courses" element={<AdminCoursesPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}
