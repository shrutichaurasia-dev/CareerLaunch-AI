import { useEffect, useState } from 'react'
import api from '../../config/api'
import { SkeletonRow } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'
import { HiOutlineClipboard } from 'react-icons/hi'

export default function AdminLogsPage() {
  const [logs,    setLogs]    = useState([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [loading, setLoading] = useState(true)

  const fetch = async (pg = 1) => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/logs', { params: { page: pg, per_page: 50 } })
      setLogs(data.logs); setTotal(data.total)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetch(page) }, [page])

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineClipboard className="w-6 h-6 text-brand-500" />
          Audit Log
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} events recorded</p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              {['Action','Resource','ID','Detail','Time'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {loading ? Array(5).fill(0).map((_, i) => (
              <tr key={i}><td colSpan={5} className="px-4"><SkeletonRow /></td></tr>
            )) : logs.map(l => (
              <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-4 py-2.5"><Badge color="brand">{l.action}</Badge></td>
                <td className="px-4 py-2.5 text-xs text-gray-500">{l.resource || '—'}</td>
                <td className="px-4 py-2.5 text-xs font-mono text-gray-400 max-w-[100px] truncate">{l.resource_id || '—'}</td>
                <td className="px-4 py-2.5 text-xs text-gray-400 max-w-xs truncate">{l.detail || '—'}</td>
                <td className="px-4 py-2.5 text-xs text-gray-400 whitespace-nowrap">{new Date(l.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
