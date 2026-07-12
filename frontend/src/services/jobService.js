import api from '../config/api'

// ─── Jobs ─────────────────────────────────────────────────────────────────────

export const searchJobs = (params) =>
  api.get('/jobs/search', { params }).then(r => r.data)

export const getRecommended = (limit = 10) =>
  api.get('/jobs/recommended', { params: { limit } }).then(r => r.data)

export const interactJob = (jobId, interaction) =>
  api.post(`/jobs/${jobId}/interact`, { interaction }).then(r => r.data)

export const saveJob = (jobId) =>
  api.post(`/jobs/${jobId}/save`).then(r => r.data)

export const markApplied = (jobId, notes = '') =>
  api.post(`/jobs/${jobId}/apply`, { notes }).then(r => r.data)

export const getSavedJobs = () =>
  api.get('/jobs/saved').then(r => r.data)

export const getApplications = (status) =>
  api.get('/jobs/applications', { params: status ? { status_filter: status } : {} }).then(r => r.data)

export const updateApplication = (appId, data) =>
  api.put(`/jobs/applications/${appId}`, data).then(r => r.data)

export const getDashboardStats = () =>
  api.get('/jobs/dashboard/stats').then(r => r.data)

export const getCompany = (name) =>
  api.get(`/jobs/company/${encodeURIComponent(name)}`).then(r => r.data)

// ─── AI ───────────────────────────────────────────────────────────────────────

export const sendChatMessage = (content, sessionId = null) =>
  api.post('/ai/chat', { content, session_id: sessionId }).then(r => r.data)

export const getChatSessions = () =>
  api.get('/ai/chat/sessions').then(r => r.data)

export const getChatSession = (id) =>
  api.get(`/ai/chat/sessions/${id}`).then(r => r.data)

export const deleteChatSession = (id) =>
  api.delete(`/ai/chat/sessions/${id}`)

export const analyseResume = (file, targetRole = '') => {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('target_role', targetRole)
  return api.post('/ai/resume/analyse', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data)
}

export const getResumeHistory = () =>
  api.get('/ai/resume/history').then(r => r.data)

export const getResumeAnalysis = (id) =>
  api.get(`/ai/resume/analysis/${id}`).then(r => r.data)
