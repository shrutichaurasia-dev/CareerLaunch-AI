import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'

// Layouts
import PublicLayout  from './layouts/PublicLayout'
import AppLayout     from './layouts/AppLayout'
import AdminLayout   from './layouts/AdminLayout'

// Public pages
import LandingPage         from './pages/LandingPage'
import LoginPage           from './pages/auth/LoginPage'
import SignupPage          from './pages/auth/SignupPage'
import ForgotPasswordPage  from './pages/auth/ForgotPasswordPage'
import EmailVerificationPage from './pages/auth/EmailVerificationPage'
import NotFoundPage        from './pages/NotFoundPage'

// App pages
import DashboardPage          from './pages/DashboardPage'
import ProfileSetupPage       from './pages/profile/ProfileSetupPage'
import JobSearchPage          from './pages/JobSearchPage'
import SavedJobsPage          from './pages/SavedJobsPage'
import ApplicationsPage       from './pages/ApplicationsPage'
import ApplicationTrackerPage from './pages/ApplicationTrackerPage'
import AISuggestionsPage      from './pages/AISuggestionsPage'
import AIMentorPage           from './pages/AIMentorPage'
import ResumeAnalyzerPage     from './pages/ResumeAnalyzerPage'
import CompanyPage            from './pages/CompanyPage'

// Admin pages
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import AdminUsersPage     from './pages/admin/AdminUsersPage'
import AdminJobsPage      from './pages/admin/AdminJobsPage'
import AdminNotifyPage    from './pages/admin/AdminNotifyPage'
import AdminLogsPage      from './pages/admin/AdminLogsPage'

// Guards
import ProtectedRoute from './components/guards/ProtectedRoute'
import GuestRoute     from './components/guards/GuestRoute'
import AdminRoute     from './components/guards/AdminRoute'

function App() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-brand-200 border-t-brand-600 animate-spin" />
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Loading CareerLaunch AI…</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route element={<GuestRoute />}>
          <Route path="/login"           element={<LoginPage />} />
          <Route path="/signup"          element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
        <Route path="/verify-email" element={<EmailVerificationPage />} />
      </Route>

      {/* Protected App */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard"     element={<DashboardPage />} />
          <Route path="/jobs"          element={<JobSearchPage />} />
          <Route path="/saved"         element={<SavedJobsPage />} />
          <Route path="/applications"  element={<ApplicationsPage />} />
          <Route path="/tracker"       element={<ApplicationTrackerPage />} />
          <Route path="/ai-jobs"       element={<AISuggestionsPage />} />
          <Route path="/ai-mentor"     element={<AIMentorPage />} />
          <Route path="/resume"        element={<ResumeAnalyzerPage />} />
          <Route path="/company/:name" element={<CompanyPage />} />
          <Route path="/profile/setup" element={<ProfileSetupPage />} />
          <Route path="*"              element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin"         element={<AdminAnalyticsPage />} />
          <Route path="/admin/users"   element={<AdminUsersPage />} />
          <Route path="/admin/jobs"    element={<AdminJobsPage />} />
          <Route path="/admin/notify"  element={<AdminNotifyPage />} />
          <Route path="/admin/logs"    element={<AdminLogsPage />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
