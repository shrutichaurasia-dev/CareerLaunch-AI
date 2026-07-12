import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineSparkles, HiOutlineRefresh } from 'react-icons/hi'
import JobCard from '../components/jobs/JobCard'
import Spinner from '../components/ui/Spinner'
import { getRecommended } from '../services/jobService'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

export default function AISuggestionsPage() {
  const { profile } = useAuth()
  const [jobs,    setJobs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const fetch = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getRecommended(20)
      setJobs(data.jobs || [])
      if (data.message) setError(data.message)
    } catch { setError('Failed to load recommendations') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const hasProfile = profile?.skills?.length > 0 && (profile?.preferred_roles?.length ?? 0) > 0

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <HiOutlineSparkles className="w-6 h-6 text-brand-500" />
            AI Job Suggestions
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Personalised recommendations based on your profile and interaction history
          </p>
        </div>
        <button onClick={fetch} disabled={loading}
          className="btn-secondary gap-2 text-sm">
          <HiOutlineRefresh className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {!hasProfile && (
        <div className="card p-5 border-l-4 border-brand-500 bg-brand-50/50 dark:bg-brand-900/10 mb-6">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            Complete your profile to get better AI recommendations
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Add your skills and preferred roles to improve match quality.{' '}
            <Link to="/profile/setup" className="link">Update profile →</Link>
          </p>
        </div>
      )}

      {loading ? (
        <Spinner size="lg" className="py-20" />
      ) : error && !jobs.length ? (
        <div className="text-center py-20">
          <HiOutlineSparkles className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">{error}</p>
          <Link to="/profile/setup" className="btn-primary mt-4">Complete Profile</Link>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <strong className="text-gray-900 dark:text-white">{jobs.length}</strong> jobs matched
            </p>
            {jobs[0]?._score && (
              <span className="text-xs text-gray-400">Sorted by AI match score</span>
            )}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {jobs.map(job => (
              <JobCard key={job.id || job.external_id} job={job} onUpdate={fetch} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
