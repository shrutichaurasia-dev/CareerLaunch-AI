import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  HiOutlineSearch, HiOutlineFilter, HiOutlineAdjustments,
  HiOutlineRefresh, HiChevronLeft, HiChevronRight, HiOutlineX,
} from 'react-icons/hi'
import JobCard from '../components/jobs/JobCard'
import Spinner from '../components/ui/Spinner'
import { searchJobs } from '../services/jobService'
import { useSearchParams } from 'react-router-dom'

const SORT_OPTIONS  = [
  { value: 'relevance', label: 'Best Match' },
  { value: 'date',      label: 'Most Recent' },
  { value: 'salary',    label: 'Highest Salary' },
]

const EXP_OPTIONS = [
  { value: '',        label: 'Any Experience' },
  { value: 'fresher', label: 'Fresher' },
  { value: 'junior',  label: 'Junior (0–2 yrs)' },
  { value: 'mid',     label: 'Mid-Level (2–5 yrs)' },
  { value: 'senior',  label: 'Senior (5+ yrs)' },
  { value: 'lead',    label: 'Lead / Principal' },
]

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote']

function FilterBar({ filters, setFilters, onReset }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineAdjustments className="w-4 h-4" />
          Filters
        </h3>
        <button onClick={onReset} className="text-xs text-brand-600 dark:text-brand-400 hover:underline">
          Reset
        </button>
      </div>

      <div className="space-y-5">
        {/* Location */}
        <div>
          <label className="label text-xs">Location</label>
          <input value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
            placeholder="Bangalore, Remote…" className="input text-sm" />
        </div>

        {/* Experience */}
        <div>
          <label className="label text-xs">Experience</label>
          <select value={filters.experience} onChange={e => setFilters(f => ({ ...f, experience: e.target.value }))}
            className="input text-sm">
            {EXP_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Job Type */}
        <div>
          <label className="label text-xs">Job Type</label>
          <div className="flex flex-wrap gap-1.5">
            {JOB_TYPES.map(t => (
              <button key={t} type="button"
                onClick={() => setFilters(f => ({ ...f, job_type: f.job_type === t ? '' : t }))}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all
                  ${filters.job_type === t
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-brand-300'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Remote only */}
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={filters.remote} onChange={e => setFilters(f => ({ ...f, remote: e.target.checked }))}
            className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Remote Only</span>
        </label>

        {/* Salary */}
        <div>
          <label className="label text-xs">Min Salary (₹)</label>
          <input type="number" value={filters.salary_min} onChange={e => setFilters(f => ({ ...f, salary_min: e.target.value }))}
            placeholder="500000" className="input text-sm" />
        </div>

        {/* Company */}
        <div>
          <label className="label text-xs">Company</label>
          <input value={filters.company} onChange={e => setFilters(f => ({ ...f, company: e.target.value }))}
            placeholder="Google, Amazon…" className="input text-sm" />
        </div>
      </div>
    </div>
  )
}

const DEFAULT_FILTERS = {
  location: '', experience: '', job_type: '', remote: false,
  salary_min: '', company: '',
}

export default function JobSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query,      setQuery]   = useState(searchParams.get('q') || '')
  const [filters,    setFilters] = useState(DEFAULT_FILTERS)
  const [sort,       setSort]    = useState('relevance')
  const [page,       setPage]    = useState(1)
  const [jobs,       setJobs]    = useState([])
  const [meta,       setMeta]    = useState({ total: 0, pages: 1 })
  const [loading,    setLoading] = useState(false)
  const [searched,   setSearched]= useState(false)
  const [showFilter, setShowFilter] = useState(false)

  const doSearch = useCallback(async (pg = 1) => {
    if (!query.trim()) return
    setLoading(true)
    setPage(pg)
    try {
      const params = {
        q: query, sort, page: pg, per_page: 20,
        ...(filters.location   && { location: filters.location }),
        ...(filters.experience && { experience: filters.experience }),
        ...(filters.job_type   && { job_type: filters.job_type }),
        ...(filters.remote     && { remote: true }),
        ...(filters.salary_min && { salary_min: Number(filters.salary_min) }),
        ...(filters.company    && { company: filters.company }),
      }
      const data = await searchJobs(params)
      setJobs(data.jobs || [])
      setMeta({ total: data.total, pages: data.pages })
      setSearched(true)
      setSearchParams({ q: query })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [query, filters, sort])

  // Auto-search if URL has q param
  useEffect(() => {
    const q = searchParams.get('q')
    if (q) { setQuery(q); }
  }, [])

  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  return (
    <div className="max-w-7xl mx-auto">
      {/* Search bar */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Find Jobs</h1>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && doSearch(1)}
              placeholder="Search jobs, companies, skills…"
              className="input pl-11 text-base h-12"
            />
          </div>
          <button onClick={() => doSearch(1)} disabled={loading || !query.trim()}
            className="btn-primary px-6 h-12 text-sm">
            {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Search'}
          </button>
          <button onClick={() => setShowFilter(f => !f)}
            className={`btn-secondary h-12 px-4 ${showFilter ? 'bg-brand-50 dark:bg-brand-900/20 border-brand-200 text-brand-600' : ''}`}>
            <HiOutlineFilter className="w-5 h-5" />
          </button>
        </div>

        {/* Sort + meta */}
        {searched && (
          <div className="flex items-center justify-between mt-3">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <strong className="text-gray-900 dark:text-white">{meta.total}</strong> jobs found
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Sort:</span>
              <select value={sort} onChange={e => { setSort(e.target.value); doSearch(1) }}
                className="text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg px-2 py-1 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-500">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-6">
        {/* Filter sidebar */}
        <AnimatePresence>
          {showFilter && (
            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 280 }} exit={{ opacity: 0, width: 0 }}
              className="flex-shrink-0 w-[280px]">
              <FilterBar filters={filters} setFilters={setFilters} onReset={resetFilters} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="card p-5 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-3/4" />
                      <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : !searched ? (
            <div className="text-center py-24">
              <HiOutlineSearch className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Search for your next opportunity</h2>
              <p className="text-gray-400 dark:text-gray-500">Enter a job title, skill, or company to find live openings</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-24">
              <HiOutlineX className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No jobs found</h2>
              <p className="text-gray-400 dark:text-gray-500">Try different keywords or adjust your filters</p>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                {jobs.map(job => (
                  <JobCard key={job.id || job.external_id} job={job} onUpdate={() => doSearch(page)} />
                ))}
              </div>

              {/* Pagination */}
              {meta.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button onClick={() => doSearch(page - 1)} disabled={page <= 1}
                    className="btn-secondary px-3 py-2 disabled:opacity-40">
                    <HiChevronLeft className="w-5 h-5" />
                  </button>
                  {Array.from({ length: Math.min(5, meta.pages) }, (_, i) => {
                    const p = Math.max(1, page - 2) + i
                    return p <= meta.pages ? (
                      <button key={p} onClick={() => doSearch(p)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors
                          ${p === page ? 'bg-brand-600 text-white' : 'btn-secondary'}`}>
                        {p}
                      </button>
                    ) : null
                  })}
                  <button onClick={() => doSearch(page + 1)} disabled={page >= meta.pages}
                    className="btn-secondary px-3 py-2 disabled:opacity-40">
                    <HiChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
