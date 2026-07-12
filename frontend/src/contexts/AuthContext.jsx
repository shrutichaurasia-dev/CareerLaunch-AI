/**
 * AuthContext — works in two modes:
 *
 * 1. FIREBASE MODE  (VITE_FIREBASE_API_KEY is set to a real key)
 *    Full flow: Firebase handles Google OAuth & email verification,
 *    JWT tokens come from the backend.
 *
 * 2. MOCK MODE  (no Firebase key — for UI development / demos)
 *    Firebase is completely bypassed.  A demo user is stored in
 *    localStorage so page refreshes stay logged-in.
 *    No backend calls are attempted when the backend is also absent.
 */
import {
  createContext, useContext, useEffect, useState, useCallback,
} from 'react'
import { auth, firebaseReady } from '../config/firebase'
import api from '../config/api'

// ── Mock demo user (used when Firebase is not configured) ─────────────────────
const MOCK_USER = {
  id:                   'mock-user-001',
  email:                'demo@careerlaunch.ai',
  auth_provider:        'email',
  is_active:            true,
  is_verified:          true,
  is_profile_complete:  true,
  is_superuser:         false,
  created_at:           new Date().toISOString(),
  profile: {
    id:                  'mock-profile-001',
    user_id:             'mock-user-001',
    full_name:           'Demo User',
    phone:               null,
    avatar_url:          null,
    bio:                 'Exploring CareerLaunch AI',
    degree:              'B.Tech Computer Science',
    college:             'IIT Bombay',
    graduation_year:     2024,
    experience_level:    'fresher',
    years_of_experience: 0,
    current_role:        null,
    current_company:     null,
    skills:              ['React', 'Python', 'Node.js', 'SQL'],
    preferred_roles:     ['Frontend Developer', 'Full Stack Engineer'],
    preferred_locations: ['Bangalore', 'Remote'],
    preferred_job_types: ['Full-time', 'Remote'],
    expected_salary_min: 600000,
    expected_salary_max: 1200000,
    linkedin_url:        null,
    github_url:          null,
    portfolio_url:       null,
    resume_url:          null,
    resume_filename:     null,
    created_at:          new Date().toISOString(),
    updated_at:          new Date().toISOString(),
  },
}

const MOCK_TOKEN = 'mock_jwt_token_for_ui_preview'
const MOCK_KEY   = 'cl_mock_session'

// ── Helpers ───────────────────────────────────────────────────────────────────

function isMockMode() {
  return !firebaseReady
}

function saveMockSession() {
  localStorage.setItem(MOCK_KEY, '1')
  localStorage.setItem('cl_access_token',  MOCK_TOKEN)
  localStorage.setItem('cl_refresh_token', MOCK_TOKEN)
}

function clearMockSession() {
  localStorage.removeItem(MOCK_KEY)
  localStorage.removeItem('cl_access_token')
  localStorage.removeItem('cl_refresh_token')
}

// ── Context ───────────────────────────────────────────────────────────────────

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // ─── Bootstrap ────────────────────────────────────────────────────────────

  useEffect(() => {
    if (isMockMode()) {
      // Restore mock session from localStorage
      if (localStorage.getItem(MOCK_KEY)) {
        setUser(MOCK_USER)
        setProfile(MOCK_USER.profile)
      }
      setLoading(false)
      return
    }

    // Firebase mode — listen for auth state
    _bootstrapFirebase()
  }, [])

  async function _bootstrapFirebase() {
    // Lazy-import to avoid ReferenceError when Firebase is null
    const { onAuthStateChanged } = await import('firebase/auth')
    const unsub = onAuthStateChanged(auth, async fbUser => {
      if (fbUser) {
        await _syncWithBackend(fbUser)
      } else {
        const token = localStorage.getItem('cl_access_token')
        if (token) {
          try {
            const { data } = await api.get('/auth/me')
            setUser(data)
            if (data.profile) setProfile(data.profile)
          } catch {
            _clearSession()
          }
        } else {
          _clearSession()
        }
      }
      setLoading(false)
    })
    return unsub
  }

  async function _syncWithBackend(fbUser) {
    try {
      const idToken      = await fbUser.getIdToken()
      const { data }     = await api.post('/auth/firebase', { id_token: idToken })
      localStorage.setItem('cl_access_token',  data.access_token)
      localStorage.setItem('cl_refresh_token', data.refresh_token)
      const me = await api.get('/auth/me')
      setUser(me.data)
      if (me.data.profile) setProfile(me.data.profile)
    } catch {
      _clearSession()
    }
  }

  function _clearSession() {
    localStorage.removeItem('cl_access_token')
    localStorage.removeItem('cl_refresh_token')
    setUser(null)
    setProfile(null)
  }

  // ─── Mock-mode actions ────────────────────────────────────────────────────

  const mockLogin = (email) => {
    const u = { ...MOCK_USER, email }
    saveMockSession()
    setUser(u)
    setProfile(u.profile)
    return u
  }

  const mockSignup = (email, fullName) => {
    const u = { ...MOCK_USER, email, profile: { ...MOCK_USER.profile, full_name: fullName } }
    saveMockSession()
    setUser(u)
    setProfile(u.profile)
    return u
  }

  const mockLogout = () => {
    clearMockSession()
    setUser(null)
    setProfile(null)
  }

  // ─── Public API (same interface whether mock or real) ─────────────────────

  const signupEmail = async (email, password, fullName) => {
    if (isMockMode()) {
      return mockSignup(email, fullName)
    }
    const { createUserWithEmailAndPassword, sendEmailVerification } = await import('firebase/auth')
    const { data } = await api.post('/auth/signup', { email, password, full_name: fullName })
    localStorage.setItem('cl_access_token',  data.access_token)
    localStorage.setItem('cl_refresh_token', data.refresh_token)
    const me = await api.get('/auth/me')
    setUser(me.data)
    try {
      const fbCred = await createUserWithEmailAndPassword(auth, email, password)
      await sendEmailVerification(fbCred.user)
    } catch { /* non-fatal */ }
    return me.data
  }

  const loginEmail = async (email, password) => {
    if (isMockMode()) {
      return mockLogin(email)
    }
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('cl_access_token',  data.access_token)
    localStorage.setItem('cl_refresh_token', data.refresh_token)
    const me = await api.get('/auth/me')
    setUser(me.data)
    if (me.data.profile) setProfile(me.data.profile)
    return me.data
  }

  const loginGoogle = async () => {
    if (isMockMode()) {
      return mockLogin('google-user@gmail.com')
    }
    const { signInWithPopup } = await import('firebase/auth')
    const { googleProvider }  = await import('../config/firebase')
    const result = await signInWithPopup(auth, googleProvider)
    await _syncWithBackend(result.user)
  }

  const forgotPassword = async (email) => {
    if (isMockMode()) {
      // Simulate success — no email is actually sent
      return Promise.resolve()
    }
    const { sendPasswordResetEmail } = await import('firebase/auth')
    return sendPasswordResetEmail(auth, email)
  }

  const logout = async () => {
    if (isMockMode()) {
      mockLogout()
      return
    }
    const { signOut } = await import('firebase/auth')
    await signOut(auth)
    _clearSession()
  }

  const refreshProfile = useCallback(async () => {
    if (isMockMode()) {
      return profile
    }
    try {
      const { data } = await api.get('/users/me/profile')
      setProfile(data)
      return data
    } catch { /* silent */ }
  }, [profile])

  // Mock-mode only: update profile fields locally (no backend call)
  const updateMockProfile = useCallback((fields) => {
    if (!isMockMode()) return
    setProfile(prev => {
      const updated = { ...(prev || MOCK_USER.profile), ...fields }
      // Persist so refreshes survive
      const storedUser = { ...(user || MOCK_USER), profile: updated, is_profile_complete: true }
      localStorage.setItem(MOCK_KEY, '1')
      // Store updated profile in sessionStorage so it survives soft-nav
      sessionStorage.setItem('cl_mock_profile', JSON.stringify(updated))
      setUser(storedUser)
      return updated
    })
  }, [user])

  // Restore mock profile from sessionStorage on mount
  useEffect(() => {
    if (isMockMode()) {
      const saved = sessionStorage.getItem('cl_mock_profile')
      if (saved) {
        try { setProfile(JSON.parse(saved)) } catch { /* ignore */ }
      }
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isMockMode: isMockMode(),
      signupEmail,
      loginEmail,
      loginGoogle,
      forgotPassword,
      logout,
      refreshProfile,
      updateMockProfile,
      isAuthenticated:   !!user,
      isProfileComplete: user?.is_profile_complete ?? false,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
