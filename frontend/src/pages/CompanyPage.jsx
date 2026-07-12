import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HiOutlineOfficeBuilding, HiOutlineGlobe, HiOutlineExternalLink,
  HiOutlineLightningBolt, HiOutlineCheckCircle, HiOutlineThumbUp,
  HiOutlineThumbDown, HiOutlineBriefcase,
} from 'react-icons/hi'
import { getCompany } from '../services/jobService'
import JobCard from '../components/jobs/JobCard'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'

const PLACEHOLDER_LOGO = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=128&bold=true&format=svg`

export default function CompanyPage() {
  const { name }  = useParams()
  const decodedName = decodeURIComponent(name)
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    setLoading(true)
    getCompany(decodedName)
      .then(setData)
      .catch(() => setError('Failed to load company details'))
      .finally(() => setLoading(false))
  }, [decodedName])

  if (loading) return <Spinner size="lg" className="py-20" />
  if (error) return (
    <div className="text-center py-20">
      <HiOutlineOfficeBuilding className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
      <p className="text-gray-500 dark:text-gray-400">{error}</p>
    </div>
  )

  const ins = data?.insights || {}
  const jobs = data?.latest_jobs || []

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="card p-7">
          <div className="flex items-start gap-6">
            <img
              src={PLACEHOLDER_LOGO(decodedName)}
              alt={decodedName}
              className="w-20 h-20 rounded-2xl border border-gray-100 dark:border-gray-700 flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{decodedName}</h1>
                  {ins.industry && (
                    <Badge color="brand" className="mt-1">{ins.industry}</Badge>
                  )}
                </div>
                {ins.founded && (
                  <span className="text-sm text-gray-400">Founded {ins.founded}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-sm text-gray-500 dark:text-gray-400">
                {ins.headquarters && (
                  <span className="flex items-center gap-1.5">
                    <HiOutlineOfficeBuilding className="w-4 h-4" /> {ins.headquarters}
                  </span>
                )}
                {ins.size && (
                  <span className="flex items-center gap-1.5">
                    <HiOutlineBriefcase className="w-4 h-4" /> {ins.size}
                  </span>
                )}
              </div>

              {ins.overview && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-4 leading-relaxed max-w-2xl">
                  {ins.overview}
                </p>
              )}

              <div className="flex gap-3 mt-4">
                <a href={`https://www.${decodedName.toLowerCase()}.com`} target="_blank" rel="noopener noreferrer"
                  className="btn-outline text-sm gap-2">
                  <HiOutlineGlobe className="w-4 h-4" /> Website
                </a>
                <Link to={`/jobs?q=${encodeURIComponent(decodedName)}`}
                  className="btn-primary text-sm gap-2">
                  <HiOutlineBriefcase className="w-4 h-4" /> View All Jobs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-5">
        {/* Tech stack */}
        {(ins.tech_stack || []).length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">Tech Stack</h3>
            <div className="flex flex-wrap gap-2">
              {ins.tech_stack.map(t => <Badge key={t} color="purple">{t}</Badge>)}
            </div>
          </div>
        )}

        {/* Culture */}
        {(ins.culture_highlights || []).length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3">Culture</h3>
            <ul className="space-y-2">
              {ins.culture_highlights.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <HiOutlineCheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Pros & Cons */}
        <div className="card p-5 space-y-4">
          {(ins.pros || []).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-green-600 dark:text-green-400 mb-2 flex items-center gap-1">
                <HiOutlineThumbUp className="w-3.5 h-3.5" /> Pros
              </h4>
              {ins.pros.slice(0, 3).map((p, i) => (
                <p key={i} className="text-xs text-gray-600 dark:text-gray-300 mb-1">• {p}</p>
              ))}
            </div>
          )}
          {(ins.cons || []).length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-red-500 mb-2 flex items-center gap-1">
                <HiOutlineThumbDown className="w-3.5 h-3.5" /> Cons
              </h4>
              {ins.cons.slice(0, 3).map((c, i) => (
                <p key={i} className="text-xs text-gray-600 dark:text-gray-300 mb-1">• {c}</p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hiring Process */}
      {(ins.hiring_process || []).length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <HiOutlineLightningBolt className="w-5 h-5 text-brand-500" /> Hiring Process
          </h3>
          <div className="space-y-3">
            {ins.hiring_process.map((step, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-700 flex items-center justify-center flex-shrink-0 text-xs font-bold text-brand-600 dark:text-brand-400">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 pt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interview Tips */}
      {(ins.interview_tips || []).length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <HiOutlineCheckCircle className="w-5 h-5 text-green-500" /> Interview Tips
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {ins.interview_tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-green-50 dark:bg-green-900/10">
                <span className="text-green-500 font-bold text-sm">✓</span>
                <p className="text-sm text-gray-700 dark:text-gray-300">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Latest Jobs */}
      {jobs.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <HiOutlineBriefcase className="w-5 h-5 text-brand-500" />
            Latest Jobs at {decodedName}
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {jobs.map(job => (
              <JobCard key={job.id} job={job} onUpdate={() => {}} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
