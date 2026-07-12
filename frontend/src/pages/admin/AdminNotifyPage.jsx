import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  HiOutlineBell, HiOutlinePaperAirplane, HiOutlineUsers, HiOutlineGlobe,
} from 'react-icons/hi'
import api from '../../config/api'

const TYPES = [
  { value: 'job_match',      label: 'New Job Match' },
  { value: 'recommendation', label: 'New Recommendation' },
  { value: 'deadline',       label: 'Deadline Reminder' },
  { value: 'status_change',  label: 'Status Change' },
]

export default function AdminNotifyPage() {
  const [form, setForm]     = useState({ type: 'job_match', title: '', body: '', link: '', user_ids: '' })
  const [sending, setSending] = useState(false)
  const [result,  setResult]  = useState(null)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const send = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSending(true)
    try {
      const payload = {
        type: form.type, title: form.title, body: form.body || undefined,
        link: form.link || undefined,
        user_ids: form.user_ids.trim()
          ? form.user_ids.split(',').map(s => s.trim()).filter(Boolean)
          : null,
      }
      const { data } = await api.post('/admin/notify', payload)
      setResult(data)
      toast.success(`Sent to ${data.sent} users!`)
      setForm({ type: 'job_match', title: '', body: '', link: '', user_ids: '' })
    } catch (err) { toast.error(err.response?.data?.detail || 'Send failed') }
    finally { setSending(false) }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineBell className="w-6 h-6 text-brand-500" />
          Send Notifications
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Push notifications to specific users or broadcast to all
        </p>
      </div>

      <div className="card p-6 space-y-5">
        {/* Type */}
        <div>
          <label className="label">Notification Type *</label>
          <select value={form.type} onChange={e => update('type', e.target.value)} className="input">
            {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="label">Title *</label>
          <input value={form.title} onChange={e => update('title', e.target.value)}
            placeholder="New jobs matching your profile are available!" className="input" />
        </div>

        {/* Body */}
        <div>
          <label className="label">Body (optional)</label>
          <textarea value={form.body} onChange={e => update('body', e.target.value)}
            rows={3} placeholder="Additional details shown in the notification…" className="input resize-none" />
        </div>

        {/* Link */}
        <div>
          <label className="label">Link (optional)</label>
          <input value={form.link} onChange={e => update('link', e.target.value)}
            placeholder="/jobs or /ai-jobs" className="input" />
        </div>

        {/* Target */}
        <div>
          <label className="label">Target Users</label>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <HiOutlineGlobe className="w-5 h-5 text-brand-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">All Active Users</p>
                <p className="text-xs text-gray-400">Leave the field below empty to notify everyone</p>
              </div>
            </div>
            <div>
              <label className="label text-xs">Or enter specific User IDs (comma-separated)</label>
              <textarea value={form.user_ids} onChange={e => update('user_ids', e.target.value)}
                rows={2} placeholder="uuid1, uuid2, uuid3…" className="input resize-none text-xs font-mono" />
            </div>
          </div>
        </div>

        <button onClick={send} disabled={sending || !form.title}
          className="btn-primary w-full justify-center gap-2 py-3">
          {sending
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <><HiOutlinePaperAirplane className="w-4 h-4" /> Send Notification</>
          }
        </button>

        {result && (
          <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              ✓ Successfully sent to <strong>{result.sent}</strong> users
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
