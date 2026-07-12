import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HiOutlineHome, HiOutlineBriefcase, HiOutlineUser,
  HiOutlineBookmark, HiOutlineDocumentText, HiOutlineSparkles,
  HiOutlineCog, HiX,
} from 'react-icons/hi'
import { useAuth } from '../../contexts/AuthContext'

import { HiOutlineChat } from 'react-icons/hi'

const navItems = [
  { label: 'Dashboard',      icon: HiOutlineHome,          href: '/dashboard' },
  { label: 'Find Jobs',      icon: HiOutlineBriefcase,     href: '/jobs' },
  { label: 'AI Suggestions', icon: HiOutlineSparkles,      href: '/ai-jobs' },
  { label: 'AI Mentor',      icon: HiOutlineChat,          href: '/ai-mentor' },
  { label: 'Saved Jobs',     icon: HiOutlineBookmark,      href: '/saved' },
  { label: 'Applications',   icon: HiOutlineDocumentText,  href: '/applications' },
  { label: 'Tracker',        icon: HiOutlineSparkles,      href: '/tracker' },
  { label: 'Resume Analyser',icon: HiOutlineCog,           href: '/resume' },
  { label: 'Profile',        icon: HiOutlineUser,          href: '/profile/setup' },
]

function NavItem({ item, onClick }) {
  const { pathname } = useLocation()
  const active = pathname === item.href

  return (
    <Link to={item.href} onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
        ${active
          ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
        }`}>
      <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-brand-600 dark:text-brand-400' : ''}`} />
      <span>{item.label}</span>
      {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-600 dark:bg-brand-400" />}
    </Link>
  )
}

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth()

  const content = (
    <div className="flex flex-col h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100 dark:border-gray-800">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-black text-xs">CL</span>
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-sm">
            CareerLaunch <span className="text-brand-600 dark:text-brand-400">AI</span>
          </span>
        </Link>
        <button onClick={onClose} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <HiX className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map(item => (
          <NavItem key={item.href} item={item} onClick={onClose} />
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-800">
        <Link to="/profile/setup" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">
              {user?.email?.[0]?.toUpperCase() ?? 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
              {user?.email ?? 'Loading…'}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">View profile</p>
          </div>
        </Link>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block h-full">{content}</div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden">
              {content}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
