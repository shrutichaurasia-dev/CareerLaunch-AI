import { useEffect, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import {
  HiOutlineBriefcase, HiOutlineSearch, HiOutlinePlus,
  HiOutlineTrash, HiOutlinePencil, HiOutlineExternalLink,
} from 'react-icons/hi'
import api from '../../config/api'
import { SkeletonRow } from '../../components/ui/Skeleton'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'

const EMPTY_JOB = {
  title: '', company_name: '', location: '', is_remote: false,
  description: '', salary_min: '', salary_max: '', salary_currency: 'INR',
  job_type: 'full-time', apply_url: '', skills_required: [], categories: [],
  experience_min: '', experience_max: '',
}

function JobForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(initial || EMPTY_JOB)
  const [skillInput, setSkillInput] = useState('')

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const addSkill = () => {
    const s = skillInput.trim()
    if (s && !form.skills_required.includes(s)) {
      update('skills_required', [...form.skills_required, s])
    }
    setSkillInput('')
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="label">Job Title *</label>
          <input value={form.title} onChange={e => update('title', e.target.value)} className="input" required /></div>
        <div><label className="label">Company *</label>
          <input value={form.company_name} onChange={e => update('company_name', e.target.value)} className="input" required /></div>
        <div><label className="label">Location</label>
          <input value={form.location} onChange={e => update('location', e.target.value)} className="input" /></div>
        <div><label className="label">Job Type</label>
          <select value={form.job_type} onChange={e => update('job_type', e.target.value)} className="input">
            {['full-time','part-time','contract','internship','remote'].map(t => <option key={t}>{t}</option>)}
          </select></div>
        <div><label className="label">Salary Min (₹)</label>
          <input type="number" value={form.salary_min} onChange={e => update('salary_min', e.target.value)} className="input" /></div>
        <div><label className="label">Salary Max (₹)</label>
          <input type="number" value={form.salary_max} onChange={e => update('salary_max', e.target.value)} className="input" /></div>
        <div><label className="label">Exp Min (yrs)</label>
          <input type="number" value={form.experience_min} onChange={e => update('experience_min', e.target.value)} className="input" /></div>
        <div><label className="label">Exp Max (yrs)</label>
          <input type="number" value={form.experience_max} onChange={e => update('experience_max', e.target.value)} className="input" /></div>
        <div className="sm:col-span-2"><label className="label">Apply URL *</label>
          <input value={form.apply_url} onChange={e => update('apply_url', e.target.value)} className="input" type="url" required /></div>
      </div>

      <div>
        <label className="label">Description</label>
        <textarea value={form.description} onChange={e => update('description', e.target.value)}
          rows={4} className="input resize-none" />
      </div>

      {/* Skills */}
      <div>
        <label className="label">Skills Required</label>
        <div className="flex gap-2 mb-2">
          <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            placeholder="Add skill…" className="input flex-1 text-sm" />
          <button type="button" onClick={addSkill} className="btn-secondary text-sm px-3">Add</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {form.skills_required.map(s => (
            <span key={s} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs">
              {s}
              <button type="button" onClick={() => update('skills_required', form.skills_required.filter(x => x !== s))} className="text-brand-400 hover:text-red-500">×</button>
            </span>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.is_remote} onChange={e => update('is_remote', e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
        <span className="text-sm text-gray-700 dark:text-gray-300">Remote Position</span>
      </label>

      <div className="flex gap-3 pt-2">
        <button onClick={() => onSave(form)} disabled={saving}
          className="btn-primary gap-2">
          {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save Job'}
        </button>
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </div>
  )
}

export default function AdminJobsPage() {
  const [jobs,    setJobs]    = useState([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [pages,   setPages]   = useState(1)
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(false)
  const [modal,   setModal]   = useState(null) // null | 'create' | job object
  const [saving,  setSaving]  = useState(false)

  const fetch = useCallback(async (pg = 1, q = search) => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/jobs', { params: { page: pg, per_page: 20, search: q } })
      setJobs(data.jobs); setTotal(data.total); setPages(data.pages)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch(1, search) }, [search])

  const save = async (form) => {
    setSaving(true)
    try {
      const payload = { ...form }
      if (payload.salary_min === '') delete payload.salary_min
      if (payload.salary_max === '') delete payload.salary_max
      if (payload.experience_min === '') delete payload.experience_min
      if (payload.experience_max === '') delete payload.experience_max

      if (modal === 'create') {
        await api.post('/admin/jobs', payload)
        toast.success('Job created!')
      } else {
        await api.put(`/admin/jobs/${modal.id}`, payload)
        toast.success('Job updated!')
      }
      setModal(null)
      fetch(page, search)
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed') }
    finally { setSaving(false) }
  }

  const del = async (id) => {
    if (!window.confirm('Delete this job listing?')) return
    try { await api.delete(`/admin/jobs/${id}`); toast.success('Deleted'); fetch(page, search) }
    catch { toast.error('Delete failed') }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiOutlineBriefcase className="w-6 h-6 text-brand-500" /> Manage Jobs
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total.toLocaleString()} total listings</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary gap-2 text-sm">
          <HiOutlinePlus className="w-4 h-4" /> Add Job
        </button>
      </div>

      <div className="relative mb-5">
        <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search by title or company…" className="input pl-10" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                {['Title','Company','Location','Type','Salary','Source','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={7} className="px-4"><SkeletonRow /></td></tr>
              )) : jobs.map(j => (
                <tr key={j.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 dark:text-white text-xs max-w-xs truncate">{j.title}</p>
                    {j.is_remote && <Badge color="green" className="mt-0.5">Remote</Badge>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">{j.company_name}</td>
                  <td className="px-4 py-3 text-xs text-gray-400 max-w-[120px] truncate">{j.location || '—'}</td>
                  <td className="px-4 py-3"><Badge color="brand">{j.job_type || '—'}</Badge></td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {j.salary_min && j.salary_max ? `₹${(j.salary_min/100000).toFixed(0)}–${(j.salary_max/100000).toFixed(0)}L` : '—'}
                  </td>
                  <td className="px-4 py-3"><Badge color="gray">{j.source}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <a href={j.apply_url} target="_blank" rel="noopener noreferrer"
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/20 text-brand-500 transition-colors">
                        <HiOutlineExternalLink className="w-4 h-4" />
                      </a>
                      <button onClick={() => setModal(j)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-yellow-500 transition-colors">
                        <HiOutlinePencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => del(j.id)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors">
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="flex justify-between items-center px-4 py-3 border-t border-gray-50 dark:border-gray-800">
            <p className="text-xs text-gray-400">{total} jobs total</p>
            <div className="flex gap-2">
              <button onClick={() => { const p = page - 1; setPage(p); fetch(p, search) }} disabled={page <= 1}
                className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
              <span className="text-xs text-gray-500 self-center">Page {page} / {pages}</span>
              <button onClick={() => { const p = page + 1; setPage(p); fetch(p, search) }} disabled={page >= pages}
                className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)}
        title={modal === 'create' ? 'Add New Job' : 'Edit Job'}
        size="lg">
        <JobForm initial={modal !== 'create' ? modal : EMPTY_JOB} onSave={save} onCancel={() => setModal(null)} saving={saving} />
      </Modal>
    </div>
  )
}
