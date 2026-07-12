import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineBookmark, HiOutlineTrash } from 'react-icons/hi'
import JobCard from '../components/jobs/JobCard'
import Spinner from '../components/ui/Spinner'
import { getSavedJobs } from '../services/jobService'

export default function SavedJobsPage() {
  const [jobs,    setJobs]    = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    setLoading(true)
    try {
      const data = await getSavedJobs()
      setJobs(data.jobs || [])
    } finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineBookmark className="w-6 h-6 text-brand-500" />
          Saved Jobs
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{jobs.length} jobs saved</p>
      </div>

      {loading ? (
        <Spinner size="lg" className="py-20" />
      ) : jobs.length === 0 ? (
        <div className="text-center py-24">
          <HiOutlineBookmark className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">No saved jobs yet</p>
          <p className="text-sm text-gray-400 mt-1">Tap the bookmark icon on any job to save it</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} onUpdate={fetch} />
          ))}
        </div>
      )}
    </div>
  )
}
