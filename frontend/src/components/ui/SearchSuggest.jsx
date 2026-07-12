import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiOutlineSearch, HiOutlineBriefcase, HiOutlineOfficeBuilding, HiOutlineClock } from 'react-icons/hi'
import { motion, AnimatePresence } from 'framer-motion'

const POPULAR = [
  'Frontend Developer', 'Backend Engineer', 'Data Scientist',
  'Product Manager', 'DevOps Engineer', 'ML Engineer',
  'React Developer', 'Python Developer', 'Full Stack',
]

export default function SearchSuggest({ className = '' }) {
  const [query,       setQuery]   = useState('')
  const [open,        setOpen]    = useState(false)
  const [recent,      setRecent]  = useState(() => {
    try { return JSON.parse(localStorage.getItem('cl_recent_searches') || '[]') } catch { return [] }
  })
  const navigate = useNavigate()
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = query.trim()
    ? POPULAR.filter(s => s.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : POPULAR.slice(0, 5)

  const doSearch = (q) => {
    const term = q.trim()
    if (!term) return
    // Save to recent
    const updated = [term, ...recent.filter(r => r !== term)].slice(0, 5)
    setRecent(updated)
    localStorage.setItem('cl_recent_searches', JSON.stringify(updated))
    setOpen(false)
    setQuery('')
    navigate(`/jobs?q=${encodeURIComponent(term)}`)
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="relative">
        <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={e => { if (e.key === 'Enter') doSearch(query) }}
          placeholder="Search jobs, companies, skills…"
          className="input pl-11 pr-4 h-11 w-full"
        />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-xl z-50 overflow-hidden"
          >
            {recent.length > 0 && !query && (
              <div className="p-2">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 px-3 py-1.5">Recent</p>
                {recent.map(r => (
                  <button key={r} onClick={() => doSearch(r)}
                    className="flex items-center gap-3 w-full px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
                    <HiOutlineClock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{r}</span>
                  </button>
                ))}
                <hr className="border-gray-100 dark:border-gray-800 my-1" />
              </div>
            )}
            <div className="p-2">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 px-3 py-1.5">
                {query ? 'Suggestions' : 'Popular Searches'}
              </p>
              {filtered.map(s => (
                <button key={s} onClick={() => doSearch(s)}
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left">
                  <HiOutlineBriefcase className="w-4 h-4 text-brand-400 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{s}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
