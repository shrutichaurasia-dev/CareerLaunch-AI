import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import AppNavbar from '../components/layout/AppNavbar'
import { useAuth } from '../contexts/AuthContext'

function MockModeAppBanner() {
  const { isMockMode } = useAuth()
  if (!isMockMode) return null
  return (
    <div className="flex-shrink-0 bg-yellow-400 dark:bg-yellow-600 text-yellow-900 dark:text-yellow-100 text-xs font-medium text-center py-1.5 px-4">
      🔶 Mock Mode — Firebase not configured. All data is local &amp; demo only.
    </div>
  )
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <MockModeAppBanner />
        <AppNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
