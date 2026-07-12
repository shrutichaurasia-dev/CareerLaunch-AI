import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import {
  HiOutlineUsers, HiOutlineBriefcase, HiOutlineDocumentText,
  HiOutlineShieldCheck, HiOutlineRefresh, HiOutlineLightningBolt,
} from 'react-icons/hi'
import api from '../../config/api'
import { SkeletonStat } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'

const STATUS_COLORS = {
  applied: '#6366f1', saved: '#94a3b8', interviewing: '#f59e0b',
  offered: '#10b981', rejected: '#ef4444', withdrawn: '#6b7280',
}
const CHART_COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#f97316','#3b82f6','#14b8a6']

function StatCard({ label, value, icon: Icon, color = 'brand', sub }) {
  const bg = {
    brand: 'from-brand-400 to-purple-500', green: 'from-green-400 to-teal-500',
    yellow: 'from-yellow-400 to-orange-500', red: 'from-red-400 to-rose-500',
    cyan: 'from-cyan-400 to-sky-500',
  }[color]
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${bg} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-3xl font-black text-gray-900 dark:text-white">{value?.toLocaleString() ?? '—'}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  )
}

export default function AdminAnalyticsPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [auto,    setAuto]    = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const { data: d } = await api.get('/admin/analytics')
      setData(d)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    fetchData()
    if (!auto) return
    const id = setInterval(fetchData, 30000)
    return () => clearInterval(id)
  }, [fetchData, auto])

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Analytics Dashboard</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          {Array(5).fill(0).map((_, i) => <SkeletonStat key={i} />)}
        </div>
      </div>
    )
  }

  const ov = data?.overview || {}

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Real-time platform overview · Auto-refreshes every 30s
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
            <input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
            Auto-refresh
          </label>
          <button onClick={fetchData} className="btn-secondary gap-2 text-sm">
            <HiOutlineRefresh className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard icon={HiOutlineUsers}       label="Total Users"        value={ov.total_users}        color="brand"  />
        <StatCard icon={HiOutlineShieldCheck} label="Verified"           value={ov.verified_users}     color="green"  />
        <StatCard icon={HiOutlineUsers}       label="Active Users"       value={ov.active_users}       color="cyan"   />
        <StatCard icon={HiOutlineBriefcase}   label="Total Jobs"         value={ov.total_jobs}         color="yellow" />
        <StatCard icon={HiOutlineDocumentText}label="Total Applications" value={ov.total_applications} color="red"    />
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily users growth */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-5">User Registrations (30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.daily_users || []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fill="url(#userGrad)" name="Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Daily applications */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-5">Applications (30 days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.daily_apps || []} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} fill="url(#appGrad)" name="Applications" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Application status pie */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-5">By Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data?.applications_by_status || []} dataKey="count" nameKey="status"
                cx="50%" cy="50%" outerRadius={75} innerRadius={40} paddingAngle={3}>
                {(data?.applications_by_status || []).map((e, i) => (
                  <Cell key={i} fill={STATUS_COLORS[e.status] || CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top companies */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-5">Top Companies</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={(data?.top_companies || []).slice(0,6)} layout="vertical"
              margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="jobs" fill="#6366f1" radius={[0, 4, 4, 0]} name="Jobs" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Popular roles */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Popular Roles</h3>
          <div className="space-y-2.5">
            {(data?.popular_roles || []).slice(0, 7).map((r, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{r.title}</span>
                    <span className="text-xs text-gray-400 ml-2 flex-shrink-0">{r.applications}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-brand-500"
                      style={{ width: `${(r.applications / (data.popular_roles[0]?.applications || 1)) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
