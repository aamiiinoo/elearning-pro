import { Route, Routes } from 'react-router'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import CourseEditorPage from './pages/instructor/CourseEditorPage'
import CourseStudentsPage from './pages/instructor/CourseStudentsPage'
import InstructorCoursesPage from './pages/instructor/InstructorCoursesPage'
import InstructorDashboardPage from './pages/instructor/InstructorDashboardPage'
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

        {/* Toute autre URL : page 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
