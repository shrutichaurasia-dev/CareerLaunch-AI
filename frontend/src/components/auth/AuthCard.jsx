import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Card */}
        <div className="card p-8 shadow-xl dark:shadow-gray-900/40">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-black text-sm">CL</span>
            </div>
            <span className="font-bold text-gray-900 dark:text-white">
              CareerLaunch <span className="text-brand-600 dark:text-brand-400">AI</span>
            </span>
          </Link>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{subtitle}</p>}

          {children}
        </div>

        {/* Background blobs */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-brand-100/40 dark:bg-brand-900/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-100/40 dark:bg-purple-900/10 blur-3xl" />
        </div>
      </motion.div>
    </div>
  )
}
