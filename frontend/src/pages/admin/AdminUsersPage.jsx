import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineUsers, HiOutlineSearch, HiOutlineShieldCheck,
  HiOutlineTrash, HiOutlinePencil, HiOutlineBan, HiOutlineCheckCircle,
} from 'react-icons/hi'
import api from '../../config/api'
import { SkeletonRow } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState([])
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  const [pages,   setPages]   = useState(1)
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async (pg = page, q = search) => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/users', { params: { page: pg, per_page: 20, search: q } })
      setUsers(data.users)
      setTotal(data.total)
      setPages(data.pages)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetch(1, search) }, [search])

  const toggle = async (id, field, current) => {
    try {
      await api.patch(`/admin/users/${id}`, { [field]: !current })
      toast.success('User updated')
      fetch(page, search)
    } catch { toast.error('Update failed') }
  }

  const del = async (id) => {
    if (!window.confirm('Delete this user? This is irreversible.')) return
    try {
      await api.delete(`/admin/users/${id}`)
      toast.success('User deleted')
      fetch(page, search)
    } catch { toast.error('Delete failed') }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiOutlineUsers className="w-6 h-6 text-brand-500" />
            Manage Users
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total.toLocaleString()} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search by email…" className="input pl-10" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                {['Email','Provider','Status','Verified','Profile','Joined','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4"><SkeletonRow /></td></tr>
                ))
              ) : users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-xs">{u.email}</p>
                      {u.is_superuser && <Badge color="red" className="mt-0.5">Admin</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge color="gray">{u.auth_provider}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge color={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Banned'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge color={u.is_verified ? 'green' : 'yellow'}>{u.is_verified ? 'Yes' : 'No'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge color={u.is_profile_complete ? 'green' : 'gray'}>{u.is_profile_complete ? 'Complete' : 'Incomplete'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => toggle(u.id, 'is_active', u.is_active)} title={u.is_active ? 'Deactivate' : 'Activate'}
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-yellow-500 transition-colors">
                        <HiOutlineBan className="w-4 h-4" />
                      </button>
                      <button onClick={() => toggle(u.id, 'is_verified', u.is_verified)} title="Toggle verified"
                        className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 text-green-500 transition-colors">
                        <HiOutlineShieldCheck className="w-4 h-4" />
                      </button>
                      <button onClick={() => del(u.id)} title="Delete user"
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

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-50 dark:border-gray-800">
            <p className="text-xs text-gray-400">{total} users total</p>
            <div className="flex gap-2">
              <button onClick={() => { setPage(p => Math.max(1, p - 1)); fetch(page - 1, search) }}
                disabled={page <= 1} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
              <span className="text-xs text-gray-500 dark:text-gray-400 self-center">Page {page} / {pages}</span>
              <button onClick={() => { setPage(p => Math.min(pages, p + 1)); fetch(page + 1, search) }}
                disabled={page >= pages} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
