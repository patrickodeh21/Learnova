import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider, useToast } from './context/ToastContext'
import { ToastContainer } from './components/Toast'
import Layout from './components/Layout'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import CourseBrowse from './pages/CourseBrowse'
import CourseDetail from './pages/CourseDetail'
import MyCourses from './pages/MyCourses'
import NotFound from './pages/NotFound'
import Wishlist from './pages/Wishlist'
import Certificates from './pages/Certificates'
import Messages from './pages/Messages'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import InstructorDashboard from './pages/InstructorDashboard'
import InstructorCourses from './pages/InstructorCourses'
import Analytics from './pages/Analytics'

function PrivateRoute({ children, requiredRole }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-main">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border-default border-t-amber-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-muted">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'instructor' ? '/instructor' : '/dashboard'} replace />
  }

  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg-main">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border-default border-t-amber-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-muted">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Routes */}
      <Route
        path="/"
        element={
          <PrivateRoute requiredRole="student">
            <Navigate to="/dashboard" replace />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <StudentDashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/my-courses"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <MyCourses />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/browse"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <CourseBrowse />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/course/:courseId"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <CourseDetail />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/wishlist"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <Wishlist />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/certificates"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <Certificates />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <PrivateRoute requiredRole="student">
            <Layout>
              <Messages />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <Layout>
              <Settings />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <Layout>
              <Profile />
            </Layout>
          </PrivateRoute>
        }
      />

      {/* Instructor Routes */}
      <Route
        path="/instructor"
        element={
          <PrivateRoute requiredRole="instructor">
            <Layout>
              <InstructorDashboard />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/instructor/courses"
        element={
          <PrivateRoute requiredRole="instructor">
            <Layout>
              <InstructorCourses />
            </Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/instructor/analytics"
        element={
          <PrivateRoute requiredRole="instructor">
            <Layout>
              <Analytics />
            </Layout>
          </PrivateRoute>
        }
      />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
          <AppToasts />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

function AppToasts() {
  const { toasts, removeToast } = useToast()
  return <ToastContainer toasts={toasts} onRemove={removeToast} />
}
