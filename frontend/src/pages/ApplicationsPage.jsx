import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineClock,
  HiOutlineXCircle, HiOutlineLightningBolt, HiOutlineOfficeBuilding,
} from 'react-icons/hi'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { getApplications, updateApplication } from '../services/jobService'
import { Link } from 'react-router-dom'

const STATUS_META = {
  applied:      { label: 'Applied',       color: 'brand',  icon: HiOutlineDocumentText },
  interviewing: { label: 'Interviewing',  color: 'yellow', icon: HiOutlineLightningBolt },
  offered:      { label: 'Offered',       color: 'green',  icon: HiOutlineCheckCircle },
  rejected:     { label: 'Rejected',      color: 'red',    icon: HiOutlineXCircle },
  saved:        { label: 'Saved',         color: 'gray',   icon: HiOutlineClock },
  withdrawn:    { label: 'Withdrawn',     color: 'gray',   icon: HiOutlineXCircle },
}

const TABS = ['all', 'applied', 'interviewing', 'offered', 'rejected']

function AppCard({ app, onUpdate }) {
  const [updating, setUpdating] = useState(false)
  const meta = STATUS_META[app.status] || STATUS_META.applied
  const Icon = meta.icon
  const job  = app.job || {}

  const update = async (status) => {
    setUpdating(true)
    try {
      await updateApplication(app.id, { status })
      toast.success(`Status updated to ${status}`)
      onUpdate()
    } catch { toast.error('Update failed') }
    finally { setUpdating(false) }
  }

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="card p-5">
      <div className="flex items-start gap-4">
        {/* Logo */}
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(job.company_name || 'C')}&background=6366f1&color=fff&size=48&bold=true&format=svg`}
          className="w-11 h-11 rounded-xl flex-shrink-0"
          alt=""
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-sm text-gray-900 dark:text-white">{job.title}</p>
              <Link to={`/company/${encodeURIComponent(job.company_name || '')}`}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400">
                {job.company_name}
              </Link>
            </div>
            <Badge color={meta.color} className="flex-shrink-0">
              <Icon className="w-3 h-3 mr-1" />
              {meta.label}
            </Badge>
          </div>

          {job.location && <p className="text-xs text-gray-400 mt-1">{job.location}</p>}
          {app.applied_at && (
            <p className="text-xs text-gray-400 mt-1">
              Applied: {new Date(app.applied_at).toLocaleDateString()}
            </p>
          )}
          {app.interview_date && (
            <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1 font-medium">
              Interview: {new Date(app.interview_date).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Status actions */}
      <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-gray-50 dark:border-gray-800">
        {['applied', 'interviewing', 'offered', 'rejected'].map(s => (
          <button key={s} onClick={() => update(s)} disabled={updating || app.status === s}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border
              ${app.status === s
                ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-brand-300'}`}>
            {STATUS_META[s]?.label}
          </button>
        ))}
        {job.apply_url && (
          <a href={job.apply_url} target="_blank" rel="noopener noreferrer"
            className="ml-auto text-xs text-brand-600 dark:text-brand-400 hover:underline">
            View Job →
          </a>
        )}
      </div>
    </motion.div>
  )
}

export default function ApplicationsPage() {
  const [apps,    setApps]    = useState([])
  const [tab,     setTab]     = useState('all')
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    setLoading(true)
    try {
      const data = await getApplications(tab === 'all' ? null : tab)
      setApps(data.applications || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [tab])

  const stats = {
    all:          apps.length,
    applied:      apps.filter(a => a.status === 'applied').length,
    interviewing: apps.filter(a => a.status === 'interviewing').length,
    offered:      apps.filter(a => a.status === 'offered').length,
    rejected:     apps.filter(a => a.status === 'rejected').length,
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineDocumentText className="w-6 h-6 text-brand-500" />
          Applications
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track your entire job hunt pipeline</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all whitespace-nowrap
              ${tab === t
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {t === 'all' ? `All (${stats.all})` : `${STATUS_META[t]?.label} (${stats[t]})`}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner size="lg" className="py-16" />
      ) : apps.length === 0 ? (
        <div className="text-center py-24">
          <HiOutlineDocumentText className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No applications yet</p>
          <p className="text-sm text-gray-400 mt-1">Start applying to jobs and track them here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map(a => <AppCard key={a.id} app={a} onUpdate={fetch} />)}
        </div>
      )}
    </div>
  )
}
