import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiOutlineBriefcase, HiOutlineDocumentText, HiOutlineBookmark,
  HiOutlineLightningBolt, HiOutlineCheckCircle, HiOutlineXCircle,
  HiOutlineSparkles, HiArrowRight, HiOutlineOfficeBuilding,
  HiOutlineTrendingUp, HiOutlineClock,
} from 'react-icons/hi'
import { useAuth } from '../contexts/AuthContext'
import { getDashboardStats, getRecommended } from '../services/jobService'
import JobCard from '../components/jobs/JobCard'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

const STAT_CONFIG = [
  { key: 'total_jobs_available', label: 'Jobs Available',       icon: HiOutlineBriefcase,    gradient: 'from-brand-400 to-purple-500' },
  { key: 'applied',              label: 'Applied',              icon: HiOutlineDocumentText, gradient: 'from-green-400 to-teal-500'   },
  { key: 'saved',                label: 'Saved',                icon: HiOutlineBookmark,     gradient: 'from-yellow-400 to-orange-500'},
  { key: 'interviewing',         label: 'Interviewing',         icon: HiOutlineLightningBolt,gradient: 'from-cyan-400 to-sky-500'     },
  { key: 'offered',              label: 'Offers',               icon: HiOutlineCheckCircle,  gradient: 'from-emerald-400 to-green-600'},
  { key: 'rejected',             label: 'Rejected',             icon: HiOutlineXCircle,      gradient: 'from-red-400 to-rose-500'     },
]

function StatCard({ label, value, icon: Icon, gradient, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="card p-5 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-3xl font-black text-gray-900 dark:text-white">{value ?? '—'}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </motion.div>
  )
}

function ActivityItem({ item }) {
  const statusColors = {
    applied: 'brand', interviewing: 'yellow', offered: 'green',
    rejected: 'red', saved: 'gray',
  }
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
        <HiOutlineBriefcase className="w-4 h-4 text-gray-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{item.job_title}</p>
        <p className="text-xs text-gray-400">{item.company_name}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Badge color={statusColors[item.status] || 'gray'}>{item.status}</Badge>
        <span className="text-xs text-gray-400">{new Date(item.date).toLocaleDateString()}</span>
      </div>
    </div>
  )
}

function TrendingCompanyCard({ company, index }) {
  return (
    <Link to={`/company/${encodeURIComponent(company.name)}`}
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-xs font-bold">{company.name[0]}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">
          {company.name}
        </p>
        <p className="text-xs text-gray-400">{company.applications} applications</p>
      </div>
      <HiArrowRight className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
    </Link>
  )
}

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const [stats,       setStats]       = useState(null)
  const [recommended, setRecommended] = useState([])
  const [loading,     setLoading]     = useState(true)

  const firstName = profile?.full_name?.split(' ')[0] ?? user?.email?.split('@')[0] ?? 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  useEffect(() => {
    Promise.all([
      getDashboardStats().then(setStats).catch(() => {}),
      getRecommended(4).then(d => setRecommended(d.jobs || [])).catch(() => {}),
    ]).finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-7xl mx-auto space-y-8">

      {/* Hero welcome */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card p-7 bg-gradient-to-br from-brand-600 via-brand-500 to-purple-600 text-white overflow-hidden relative">
          <div className="absolute -right-10 -top-10 w-52 h-52 rounded-full bg-white/5" />
          <div className="absolute -right-5 top-16 w-36 h-36 rounded-full bg-white/5" />
          <div className="absolute bottom-0 left-1/3 w-40 h-40 rounded-full bg-white/5" />
          <div className="relative z-10">
            <p className="text-brand-100 text-sm font-medium mb-1">{greeting},</p>
            <h1 className="text-3xl font-bold mb-2">{firstName} 👋</h1>
            <p className="text-brand-100 text-sm mb-6 max-w-lg">
              {profile?.is_profile_complete ?? user?.is_profile_complete
                ? 'Your AI-powered job recommendations are ready. Start exploring!'
                : 'Complete your profile to unlock personalised AI job recommendations.'}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/jobs" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-brand-600 rounded-xl text-sm font-semibold hover:bg-brand-50 transition-colors">
                <HiOutlineBriefcase className="w-4 h-4" /> Find Jobs
              </Link>
              <Link to="/ai-jobs" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-sm font-semibold transition-colors">
                <HiOutlineSparkles className="w-4 h-4" /> AI Suggestions
              </Link>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      {loading ? (
        <Spinner size="lg" className="py-8" />
      ) : (
        <>
          <div>
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
              Overview
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {STAT_CONFIG.map((cfg, i) => (
                <StatCard
                  key={cfg.key}
                  {...cfg}
                  value={stats?.stats?.[cfg.key] ?? 0}
                  index={i}
                />
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recommended Jobs */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-2">
                  <HiOutlineSparkles className="w-4 h-4 text-brand-500" />
                  Recommended for You
                </h2>
                <Link to="/ai-jobs" className="text-xs link">View all →</Link>
              </div>
              {recommended.length === 0 ? (
                <div className="card p-8 text-center">
                  <HiOutlineSparkles className="w-10 h-10 text-gray-200 dark:text-gray-700 mx-auto mb-3" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Complete your profile to get AI job recommendations
                  </p>
                  <Link to="/profile/setup" className="btn-primary mt-4 text-sm">Set Up Profile</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recommended.map(job => (
                    <JobCard key={job.id || job.external_id} job={job} onUpdate={() => {}} />
                  ))}
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Trending Companies */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-2">
                    <HiOutlineTrendingUp className="w-4 h-4 text-orange-500" />
                    Trending Companies
                  </h2>
                </div>
                <div className="card divide-y divide-gray-50 dark:divide-gray-800 overflow-hidden">
                  {(stats?.trending_companies || []).length === 0 ? (
                    <p className="p-4 text-sm text-gray-400 dark:text-gray-500 text-center">No data yet</p>
                  ) : (
                    (stats.trending_companies).map((c, i) => (
                      <TrendingCompanyCard key={c.name} company={c} index={i} />
                    ))
                  )}
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-2">
                    <HiOutlineClock className="w-4 h-4 text-brand-500" />
                    Recent Activity
                  </h2>
                  <Link to="/applications" className="text-xs link">View all →</Link>
                </div>
                <div className="card p-4">
                  {(stats?.activity || []).length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-gray-400 dark:text-gray-500">No activity yet</p>
                    </div>
                  ) : (
                    stats.activity.map((item, i) => (
                      <ActivityItem key={i} item={item} />
                    ))
                  )}
                </div>
              </div>

              {/* Quick Links */}
              <div>
                <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">Quick Actions</h2>
                <div className="space-y-2">
                  {[
                    { to: '/ai-mentor', icon: HiOutlineSparkles,      label: 'AI Career Mentor',    sub: 'Get personalised advice' },
                    { to: '/resume',    icon: HiOutlineDocumentText,   label: 'Analyse Resume',      sub: 'Check ATS score + tips' },
                    { to: '/applications', icon: HiOutlineLightningBolt, label: 'Application Tracker', sub: 'Update your pipeline' },
                  ].map(q => (
                    <Link key={q.to} to={q.to}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                      <div className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                        <q.icon className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400">{q.label}</p>
                        <p className="text-xs text-gray-400">{q.sub}</p>
                      </div>
                      <HiArrowRight className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
