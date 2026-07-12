import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineBookmark, HiBookmark, HiOutlineHeart, HiHeart,
  HiOutlineThumbDown, HiThumbDown, HiOutlineShare,
  HiOutlineBriefcase, HiOutlineLocationMarker, HiOutlineClock,
  HiOutlineCurrencyRupee, HiExternalLink, HiOutlineCheckCircle,
  HiOutlineOfficeBuilding,
} from 'react-icons/hi'
import { Link, useNavigate } from 'react-router-dom'
import Badge from '../ui/Badge'
import { saveJob, interactJob, markApplied } from '../../services/jobService'

const PLACEHOLDER_LOGO = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=64&bold=true&format=svg`

function formatSalary(min, max, currency = 'INR') {
  if (!min && !max) return null
  const fmt = (v) => {
    if (!v) return null
    if (currency === 'INR') return v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v.toLocaleString()}`
    return `$${(v / 1000).toFixed(0)}K`
  }
  const a = fmt(min), b = fmt(max)
  if (a && b) return `${a} – ${b}`
  return a || b
}

function timeAgo(iso) {
  if (!iso) return null
  const diff = Date.now() - new Date(iso).getTime()
  const d = Math.floor(diff / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d < 7)  return `${d}d ago`
  if (d < 30) return `${Math.floor(d / 7)}w ago`
  return `${Math.floor(d / 30)}mo ago`
}

export default function JobCard({ job, onUpdate }) {
  const [saved,   setSaved]   = useState(job.is_saved   ?? false)
  const [liked,   setLiked]   = useState(job.user_interaction === 'like')
  const [disliked,setDisliked]= useState(job.user_interaction === 'dislike')
  const [applied, setApplied] = useState(job.is_applied ?? false)
  const [loading, setLoading] = useState(null)
  const navigate = useNavigate()

  const act = async (fn, key) => {
    if (loading) return
    setLoading(key)
    try { await fn() }
    catch { toast.error('Action failed') }
    finally { setLoading(null) }
  }

  const handleSave = () => act(async () => {
    const r = await saveJob(job.id)
    setSaved(r.action === 'saved')
    toast.success(r.action === 'saved' ? 'Job saved!' : 'Removed from saved')
    onUpdate?.()
  }, 'save')

  const handleLike = () => act(async () => {
    const r = await interactJob(job.id, 'like')
    if (r.action === 'removed') { setLiked(false) }
    else { setLiked(true); setDisliked(false) }
    onUpdate?.()
  }, 'like')

  const handleDislike = () => act(async () => {
    const r = await interactJob(job.id, 'dislike')
    if (r.action === 'removed') { setDisliked(false) }
    else { setDisliked(true); setLiked(false) }
    onUpdate?.()
  }, 'dislike')

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(job.apply_url)
      toast.success('Job link copied!')
    } catch { toast.error('Copy failed') }
    await interactJob(job.id, 'share').catch(() => {})
  }

  const handleApply = () => act(async () => {
    await markApplied(job.id)
    setApplied(true)
    toast.success('Marked as applied!')
    onUpdate?.()
  }, 'apply')

  const salary = formatSalary(job.salary_min, job.salary_max, job.salary_currency)
  const exp = job.experience_min != null && job.experience_max != null
    ? `${job.experience_min}–${job.experience_max} yrs`
    : job.experience_min != null ? `${job.experience_min}+ yrs`
    : null

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5 hover:shadow-md hover:border-brand-200 dark:hover:border-brand-700 transition-all duration-200 group"
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        {/* Logo */}
        <div className="flex-shrink-0">
          <img
            src={job.company_logo || PLACEHOLDER_LOGO(job.company_name)}
            alt={job.company_name}
            className="w-11 h-11 rounded-xl object-contain border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-0.5"
            onError={e => { e.currentTarget.src = PLACEHOLDER_LOGO(job.company_name) }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">
                {job.title}
              </h3>
              <Link
                to={`/company/${encodeURIComponent(job.company_name)}`}
                className="text-xs text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors font-medium"
              >
                {job.company_name}
              </Link>
            </div>
            {job._score && (
              <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20 px-2 py-0.5 rounded-lg flex-shrink-0">
                {Math.round(job._score)}% match
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-3">
        {job.location && (
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <HiOutlineLocationMarker className="w-3.5 h-3.5" />
            {job.location}
          </span>
        )}
        {salary && (
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <HiOutlineCurrencyRupee className="w-3.5 h-3.5" />
            {salary}
          </span>
        )}
        {exp && (
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
            <HiOutlineBriefcase className="w-3.5 h-3.5" />
            {exp}
          </span>
        )}
        {job.posted_at && (
          <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 ml-auto">
            <HiOutlineClock className="w-3.5 h-3.5" />
            {timeAgo(job.posted_at)}
          </span>
        )}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {job.is_remote && <Badge color="green">Remote</Badge>}
        {job.job_type && <Badge color="brand">{job.job_type}</Badge>}
        {job.source && <Badge color="gray">{job.source}</Badge>}
        {applied && <Badge color="green"><HiOutlineCheckCircle className="w-3 h-3 mr-1" />Applied</Badge>}
        {(job.skills_required || []).slice(0, 3).map(s => (
          <Badge key={s} color="purple">{s}</Badge>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-gray-50 dark:border-gray-800">
        {/* Like */}
        <button onClick={handleLike} disabled={!!loading}
          title="Like"
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${liked ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'}`}>
          {liked ? <HiHeart className="w-4.5 h-4.5" /> : <HiOutlineHeart className="w-4.5 h-4.5" />}
        </button>

        {/* Dislike */}
        <button onClick={handleDislike} disabled={!!loading}
          title="Not interested"
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${disliked ? 'text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
          {disliked ? <HiThumbDown className="w-4.5 h-4.5" /> : <HiOutlineThumbDown className="w-4.5 h-4.5" />}
        </button>

        {/* Save */}
        <button onClick={handleSave} disabled={!!loading}
          title="Save"
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${saved ? 'text-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20'}`}>
          {saved ? <HiBookmark className="w-4.5 h-4.5" /> : <HiOutlineBookmark className="w-4.5 h-4.5" />}
        </button>

        {/* Share */}
        <button onClick={handleShare} title="Copy link"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors">
          <HiOutlineShare className="w-4.5 h-4.5" />
        </button>

        {/* Mark Applied */}
        <button onClick={handleApply} disabled={applied || !!loading}
          title="Mark as applied"
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${applied ? 'text-green-600 bg-green-50 dark:bg-green-900/20' : 'text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'}`}>
          <HiOutlineCheckCircle className="w-4.5 h-4.5" />
        </button>

        {/* Apply */}
        <a href={job.apply_url} target="_blank" rel="noopener noreferrer"
          className="ml-auto btn-primary text-xs px-3 py-1.5 gap-1.5">
          Apply <HiExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </motion.div>
  )
}
