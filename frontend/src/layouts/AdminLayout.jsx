import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  HiOutlineChartBar, HiOutlineUsers, HiOutlineBriefcase,
  HiOutlineBell, HiOutlineClipboard, HiOutlineViewGrid,
  HiArrowLeft,
} from 'react-icons/hi'

const adminNav = [
  { label: 'Overview',      icon: HiOutlineChartBar,   href: '/admin' },
  { label: 'Users',         icon: HiOutlineUsers,       href: '/admin/users' },
  { label: 'Jobs',          icon: HiOutlineBriefcase,   href: '/admin/jobs' },
  { label: 'Notifications', icon: HiOutlineBell,        href: '/admin/notify' },
  { label: 'Audit Log',     icon: HiOutlineClipboard,   href: '/admin/logs' },
]

export default function AdminLayout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Admin Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col">
        <div className="h-16 flex items-center px-4 border-b border-gray-100 dark:border-gray-800 gap-2">
          <div className="w-7 h-7 rounded-lg bg-red-500 flex items-center justify-center">
            <HiOutlineViewGrid className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm text-gray-900 dark:text-white">Admin Panel</span>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {adminNav.map(n => (
            <Link key={n.href} to={n.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${pathname === n.href || (n.href !== '/admin' && pathname.startsWith(n.href))
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
              <n.icon className="w-4.5 h-4.5 flex-shrink-0" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-100 dark:border-gray-800">
          <Link to="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <HiArrowLeft className="w-4 h-4" /> Back to App
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  )
}
