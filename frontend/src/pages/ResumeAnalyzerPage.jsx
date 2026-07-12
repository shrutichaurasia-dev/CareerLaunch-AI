import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineDocumentText, HiOutlineUpload, HiOutlineCheckCircle,
  HiOutlineXCircle, HiOutlineLightningBolt, HiOutlineSparkles,
  HiOutlineAcademicCap, HiOutlineSearch, HiOutlineX, HiOutlineRefresh,
} from 'react-icons/hi'
import { analyseResume } from '../services/jobService'
import Badge from '../components/ui/Badge'

function ScoreRing({ score }) {
  const r = 54
  const c = 2 * Math.PI * r
  const pct = (score || 0) / 100
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" className="dark:stroke-gray-700" />
        <circle cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-gray-900 dark:text-white">{score}</span>
        <span className="text-xs text-gray-400">/ 100</span>
      </div>
    </div>
  )
}

function SuggestionCard({ item }) {
  return (
    <div className="flex gap-3 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
      <div className="w-8 h-8 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 flex items-center justify-center flex-shrink-0">
        <HiOutlineLightningBolt className="w-4 h-4 text-yellow-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-0.5">{item.category}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.issue}</p>
        <p className="text-xs text-brand-600 dark:text-brand-400 font-medium">✓ {item.fix}</p>
      </div>
    </div>
  )
}

export default function ResumeAnalyzerPage() {
  const [file,        setFile]        = useState(null)
  const [targetRole,  setTargetRole]  = useState('')
  const [loading,     setLoading]     = useState(false)
  const [result,      setResult]      = useState(null)
  const inputRef = useRef()

  const onDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) setFile(f)
  }

  const analyse = async () => {
    if (!file) { toast.error('Please select a file'); return }
    setLoading(true)
    setResult(null)
    try {
      const data = await analyseResume(file, targetRole)
      setResult(data)
      toast.success(`ATS Score: ${data.ats_score}/100`)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Analysis failed')
    } finally { setLoading(false) }
  }

  const reset = () => { setFile(null); setResult(null) }

  const full = result?.full || {}
  const score = result?.ats_score ?? full?.ats_score ?? null
  const skills = result?.extracted_skills || full?.extracted_skills || []
  const missing = result?.missing_skills || full?.missing_skills || []
  const suggestions = result?.suggestions || full?.suggestions || []
  const strengths = full?.strengths || []
  const weaknesses = full?.weaknesses || []
  const sections = full?.sections_found || []
  const sectionsM = full?.sections_missing || []

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineDocumentText className="w-6 h-6 text-brand-500" />
          Resume Analyser
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Upload your resume and get an AI-powered ATS score, skill analysis, and improvement tips
        </p>
      </div>

      {!result ? (
        <div className="max-w-2xl mx-auto space-y-5">
          {/* Upload */}
          <div
            onDrop={onDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => !file && inputRef.current.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer
              ${file
                ? 'border-brand-400 bg-brand-50/50 dark:bg-brand-900/10'
                : 'border-gray-200 dark:border-gray-700 hover:border-brand-400 dark:hover:border-brand-500'}`}
          >
            {file ? (
              <div>
                <HiOutlineDocumentText className="w-14 h-14 text-brand-500 mx-auto mb-3" />
                <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
                <p className="text-sm text-gray-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  className="mt-3 text-xs text-red-500 hover:underline">Remove</button>
              </div>
            ) : (
              <>
                <HiOutlineUpload className="w-14 h-14 text-gray-200 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                  Drop your resume here
                </p>
                <p className="text-sm text-gray-400 mt-1">or <span className="text-brand-600 dark:text-brand-400">browse</span> — PDF, DOCX, TXT</p>
              </>
            )}
            <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.txt"
              onChange={e => e.target.files[0] && setFile(e.target.files[0])} className="hidden" />
          </div>

          {/* Target role */}
          <div>
            <label className="label">Target Role (optional)</label>
            <div className="relative">
              <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input value={targetRole} onChange={e => setTargetRole(e.target.value)}
                placeholder="Frontend Engineer, Data Scientist…" className="input pl-10" />
            </div>
          </div>

          <button onClick={analyse} disabled={!file || loading}
            className="btn-primary w-full justify-center py-3.5 text-base gap-2">
            {loading ? (
              <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analysing…</>
            ) : (
              <><HiOutlineSparkles className="w-5 h-5" /> Analyse Resume</>
            )}
          </button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Score + reset */}
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Analysis Results</h2>
            <button onClick={reset} className="btn-secondary gap-2 text-sm">
              <HiOutlineRefresh className="w-4 h-4" /> Analyse Another
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {/* ATS Score */}
            <div className="card p-6 text-center">
              <h3 className="font-semibold text-sm text-gray-500 dark:text-gray-400 mb-4">ATS Score</h3>
              {score !== null ? <ScoreRing score={score} /> : <p className="text-gray-400">—</p>}
              <p className={`text-sm font-semibold mt-4 ${score >= 75 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                {score >= 75 ? 'Excellent — ATS-optimised' : score >= 50 ? 'Good — Room to improve' : 'Needs work — Low ATS compatibility'}
              </p>
            </div>

            {/* Sections */}
            <div className="card p-6">
              <h3 className="font-semibold text-sm text-gray-500 dark:text-gray-400 mb-4">Resume Sections</h3>
              <div className="space-y-2">
                {sections.map(s => (
                  <div key={s} className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                    <HiOutlineCheckCircle className="w-4 h-4 flex-shrink-0" /> {s}
                  </div>
                ))}
                {sectionsM.map(s => (
                  <div key={s} className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                    <HiOutlineXCircle className="w-4 h-4 flex-shrink-0" /> {s} <span className="text-xs text-gray-400">(missing)</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths vs weaknesses */}
            <div className="card p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-sm text-green-600 dark:text-green-400 mb-2">Strengths</h3>
                <ul className="space-y-1">
                  {strengths.slice(0, 4).map((s, i) => (
                    <li key={i} className="text-xs text-gray-600 dark:text-gray-300 flex gap-1.5">
                      <span className="text-green-500 font-bold">+</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-red-600 dark:text-red-400 mb-2">Weaknesses</h3>
                <ul className="space-y-1">
                  {weaknesses.slice(0, 4).map((s, i) => (
                    <li key={i} className="text-xs text-gray-600 dark:text-gray-300 flex gap-1.5">
                      <span className="text-red-500 font-bold">−</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="card p-6">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <HiOutlineCheckCircle className="w-4 h-4 text-green-500" /> Extracted Skills ({skills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.length ? skills.map(s => <Badge key={s} color="green">{s}</Badge>)
                  : <p className="text-xs text-gray-400">No skills detected</p>}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <HiOutlineXCircle className="w-4 h-4 text-red-500" /> Missing Skills ({missing.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {missing.length ? missing.map(s => <Badge key={s} color="red">{s}</Badge>)
                  : <p className="text-xs text-gray-400">No critical gaps found</p>}
              </div>
            </div>
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <HiOutlineLightningBolt className="w-5 h-5 text-yellow-500" />
                Improvement Suggestions
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {suggestions.map((s, i) => <SuggestionCard key={i} item={s} />)}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
