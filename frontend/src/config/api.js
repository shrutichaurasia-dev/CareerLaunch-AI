import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

const MOCK_TOKEN = 'mock_jwt_token_for_ui_preview'

// ── Mock-mode empty payloads for every endpoint pattern ───────────────────────
// When the mock token is in use, intercept requests and return sensible empty
// data rather than letting the real backend reject the placeholder token.
const MOCK_RESPONSES = {
  'GET /notifications':               { notifications: [], unread_count: 0 },
  'GET /jobs/dashboard/stats':        { total_jobs_available: 0, applied: 0, saved: 0, interviewing: 0, offered: 0, rejected: 0, recent_activity: [] },
  'GET /jobs/recommended':            { jobs: [], total: 0 },
  'GET /jobs/search':                 { jobs: [], total: 0, page: 1, per_page: 20 },
  'GET /jobs/saved':                  { jobs: [], total: 0 },
  'GET /jobs/applications':           { applications: [], total: 0 },
  'GET /ai/chat/sessions':            [],
  'GET /ai/resume/history':           [],
  'GET /admin/analytics':             { users: {}, jobs: {}, applications: {}, ai: {} },
  'GET /admin/users':                 { users: [], total: 0 },
  'GET /admin/jobs':                  { jobs: [], total: 0 },
  'GET /admin/logs':                  { logs: [], total: 0 },
  'GET /users/me/profile':            null,
  'GET /auth/me':                     null,
}

function getMockResponse(method, url) {
  // Strip query string for matching
  const path = url.replace(/\?.*$/, '').replace(
    import.meta.env.VITE_API_BASE_URL || '/api/v1',
    ''
  )
  const key = `${method.toUpperCase()} ${path}`
  // Exact match first
  if (key in MOCK_RESPONSES) return MOCK_RESPONSES[key]
  // Prefix match (handles dynamic segments like /jobs/applications/:id)
  const prefixMatch = Object.keys(MOCK_RESPONSES).find(k => {
    const [m, p] = k.split(' ')
    return m === method.toUpperCase() && path.startsWith(p)
  })
  if (prefixMatch) return MOCK_RESPONSES[prefixMatch]
  // POST/PUT/DELETE in mock mode → return empty success
  return {}
}

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(config => {
  const token = localStorage.getItem('cl_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Response interceptor: auto-refresh + mock-mode short-circuit ─────────────
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    const token    = localStorage.getItem('cl_access_token')

    // ── Mock mode: never hit backend, return empty data silently ──────────────
    if (token === MOCK_TOKEN) {
      const mockData = getMockResponse(original.method, original.url)
      // Return a fake successful axios-style response
      return Promise.resolve({
        data:    mockData,
        status:  200,
        statusText: 'OK (mock)',
        headers: {},
        config:  original,
      })
    }

    // ── Real mode: attempt token refresh on 401 ───────────────────────────────
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('cl_refresh_token')
      if (refresh && refresh !== MOCK_TOKEN) {
        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/auth/refresh`,
            { refresh_token: refresh },
          )
          localStorage.setItem('cl_access_token',  data.access_token)
          localStorage.setItem('cl_refresh_token', data.refresh_token)
          original.headers.Authorization = `Bearer ${data.access_token}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }

    return Promise.reject(err)
  },
)

export default api
