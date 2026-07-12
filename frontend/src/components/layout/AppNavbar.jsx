import { Link } from 'react-router-dom'
import { HiMenuAlt2 } from 'react-icons/hi'
import { FiSun, FiMoon, FiLogOut } from 'react-icons/fi'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import NotificationPanel from '../ui/NotificationPanel'
import SearchSuggest from '../ui/SearchSuggest'

export default function AppNavbar({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 md:px-8 flex-shrink-0 gap-4">
      {/* Left */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <button onClick={onMenuClick}
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <HiMenuAlt2 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {/* Search — centered */}
      <div className="flex-1 max-w-md hidden sm:block">
        <SearchSuggest />
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Notifications */}
        <NotificationPanel />

        {/* Theme toggle */}
        <button onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          {theme === 'dark' ? <FiSun className="w-4 h-4 text-gray-400" /> : <FiMoon className="w-4 h-4 text-gray-500" />}
        </button>

        {/* Avatar */}
        <Link to="/profile/setup" className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center">
          <span className="text-white text-sm font-bold">{user?.email?.[0]?.toUpperCase() ?? 'U'}</span>
        </Link>

        {/* Logout */}
        <button onClick={logout}
          className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 transition-colors">
          <FiLogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
