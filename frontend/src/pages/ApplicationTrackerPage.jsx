import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineDocumentText, HiOutlineBookmark, HiOutlineCheckCircle,
  HiOutlineLightningBolt, HiOutlineUsers, HiOutlineCurrencyDollar,
  HiOutlineXCircle, HiOutlineCode, HiArrowRight,
} from 'react-icons/hi'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import { getApplications, updateApplication } from '../services/jobService'
import { Link } from 'react-router-dom'

// 7-stage pipeline
const STAGES = [
  { id: 'saved',        label: 'Saved',       icon: HiOutlineBookmark,         color: 'gray'   },
  { id: 'applied',      label: 'Applied',     icon: HiOutlineDocumentText,     color: 'brand'  },
  { id: 'oa',           label: 'OA / Test',   icon: HiOutlineCode,             color: 'cyan'   },
  { id: 'interview',    label: 'Interview',   icon: HiOutlineLightningBolt,    color: 'yellow' },
  { id: 'hr',           label: 'HR Round',    icon: HiOutlineUsers,            color: 'purple' },
  { id: 'offered',      label: 'Offer',       icon: HiOutlineCurrencyDollar,   color: 'green'  },
  { id: 'rejected',     label: 'Rejected',    icon: HiOutlineXCircle,          color: 'red'    },
]

const BADGE_COLORS = {
  saved: 'gray', applied: 'brand', oa: 'cyan', interview: 'yellow',
  hr: 'purple', offered: 'green', rejected: 'red', interviewing: 'yellow', withdrawn: 'gray',
}

// Map legacy backend statuses to our pipeline
const NORMALIZE = {
  saved: 'saved', applied: 'applied', interviewing: 'interview',
  offered: 'offered', rejected: 'rejected', withdrawn: 'rejected',
}

function ApplicationKanbanCard({ app, onUpdate }) {
  const [updating, setUpdating] = useState(false)
  const job = app.job || {}

  const moveTo = async (stageId) => {
    setUpdating(true)
    try {
      await updateApplication(app.id, { status: stageId === 'oa' ? 'interviewing' : stageId })
      toast.success(`Moved to ${STAGES.find(s => s.id === stageId)?.label}`)
      onUpdate()
    } catch { toast.error('Update failed') }
    finally { setUpdating(false) }
  }

  const currentStage = NORMALIZE[app.status] || app.status

  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="card p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(job.company_name || 'C')}&background=6366f1&color=fff&size=40&bold=true&format=svg`}
          className="w-9 h-9 rounded-lg flex-shrink-0"
          alt=""
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{job.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{job.company_name}</p>
        </div>
      </div>
      {job.location && (
        <p className="text-xs text-gray-400 mb-3">{job.location}</p>
      )}
      <div className="flex items-center justify-between">
        <Badge color={BADGE_COLORS[app.status] || 'gray'}>{STAGES.find(s => s.id === currentStage)?.label || app.status}</Badge>
        <p className="text-xs text-gray-400">{new Date(app.created_at).toLocaleDateString()}</p>
      </div>
      {/* Quick stage selectors */}
      <div className="mt-3 pt-2.5 border-t border-gray-50 dark:border-gray-800 flex flex-wrap gap-1">
        {STAGES.filter(s => s.id !== currentStage && s.id !== 'saved').map(s => (
          <button key={s.id} onClick={() => moveTo(s.id)} disabled={updating}
            className="px-2 py-0.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-brand-300 hover:text-brand-600 transition-all">
            → {s.label}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

function KanbanColumn({ stage, apps, onUpdate }) {
  return (
    <div className="flex-shrink-0 w-64">
      <div className="flex items-center gap-2 mb-3">
        <stage.icon className="w-4 h-4 text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{stage.label}</h3>
        <span className="ml-auto text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full w-5 h-5 flex items-center justify-center">
          {apps.length}
        </span>
      </div>
      <div className="space-y-3 min-h-16">
        {apps.map(a => (
          <ApplicationKanbanCard key={a.id} app={a} onUpdate={onUpdate} />
        ))}
      </div>
    </div>
  )
}

export default function ApplicationTrackerPage() {
  const [apps,    setApps]    = useState([])
  const [view,    setView]    = useState('kanban') // kanban | list
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getApplications()
      setApps(data.applications || [])
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  // Map apps to stages
  const byStage = STAGES.reduce((acc, s) => {
    acc[s.id] = apps.filter(a => {
      const norm = NORMALIZE[a.status] || a.status
      return norm === s.id
    })
    return acc
  }, {})

  // Chart data
  const chartData = STAGES.map(s => ({
    name: s.label, count: byStage[s.id]?.length || 0,
  }))

  const total = apps.length
  const offer_rate = total ? ((byStage.offered?.length || 0) / total * 100).toFixed(1) : 0

  return (
    <div className="max-w-full mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiOutlineDocumentText className="w-6 h-6 text-brand-500" />
            Application Tracker
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {total} total applications · Offer rate: {offer_rate}%
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button onClick={() => setView('kanban')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'kanban' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>
              Kanban
            </button>
            <button onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${view === 'list' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>
              List
            </button>
          </div>
          <Link to="/jobs" className="btn-primary text-sm gap-2">
            Find More Jobs <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Mini chart */}
      {total > 0 && (
        <div className="card p-4 mb-6">
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
              <Tooltip formatter={(v, n) => [v, 'Applications']} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {loading ? (
        <Spinner size="lg" className="py-16" />
      ) : total === 0 ? (
        <div className="text-center py-24">
          <HiOutlineDocumentText className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No applications yet</p>
          <p className="text-sm text-gray-400 mb-6">Start applying to jobs and track your entire pipeline here</p>
          <Link to="/jobs" className="btn-primary">Find Jobs</Link>
        </div>
      ) : view === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {STAGES.map(s => (
              <KanbanColumn key={s.id} stage={s} apps={byStage[s.id] || []} onUpdate={fetch} />
            ))}
          </div>
        </div>
      ) : (
        /* List view */
        <div className="space-y-3">
          {apps.map(a => (
            <motion.div key={a.id} layout className="card p-4 flex items-center gap-4">
              <img
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(a.job?.company_name || 'C')}&background=6366f1&color=fff&size=40&bold=true&format=svg`}
                className="w-10 h-10 rounded-lg flex-shrink-0"
                alt=""
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{a.job?.title}</p>
                <p className="text-xs text-gray-400">{a.job?.company_name} {a.job?.location ? `· ${a.job.location}` : ''}</p>
              </div>
              <Badge color={BADGE_COLORS[a.status] || 'gray'}>
                {STAGES.find(s => s.id === (NORMALIZE[a.status] || a.status))?.label || a.status}
              </Badge>
              <p className="text-xs text-gray-400">{new Date(a.created_at).toLocaleDateString()}</p>
              {a.job?.apply_url && (
                <a href={a.job.apply_url} target="_blank" rel="noopener noreferrer"
                  className="text-xs text-brand-600 dark:text-brand-400 hover:underline">View →</a>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
