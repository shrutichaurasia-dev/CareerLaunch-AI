import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiOutlineSearch, HiArrowLeft } from 'react-icons/hi'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950 px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        {/* 404 illustration */}
        <div className="relative mb-8">
          <div className="text-[9rem] font-black text-gray-100 dark:text-gray-800 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
              <HiOutlineSearch className="w-10 h-10 text-brand-500" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Page not found
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
          We couldn't find the page you're looking for. It may have been moved or deleted.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="btn-primary gap-2">
            <HiArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <Link to="/jobs" className="btn-secondary gap-2">
            Browse Jobs
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
