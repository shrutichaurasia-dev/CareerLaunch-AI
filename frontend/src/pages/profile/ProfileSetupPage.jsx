import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineUser, HiOutlineAcademicCap, HiOutlineBriefcase,
  HiOutlineSparkles, HiOutlineLink, HiOutlineDocumentText,
  HiOutlineCheckCircle, HiOutlineChevronRight, HiOutlineChevronLeft,
  HiOutlineUpload, HiOutlineX,
} from 'react-icons/hi'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../config/api'
import { firebaseReady } from '../../config/firebase'

const STEPS = [
  { id: 'basic',    icon: HiOutlineUser,          title: 'Basic Info',    desc: 'Your name and contact details' },
  { id: 'education',icon: HiOutlineAcademicCap,   title: 'Education',     desc: 'Degree and institution' },
  { id: 'experience',icon: HiOutlineBriefcase,    title: 'Experience',    desc: 'Work history and level' },
  { id: 'skills',   icon: HiOutlineSparkles,      title: 'Skills',        desc: 'Skills and job preferences' },
  { id: 'links',    icon: HiOutlineLink,          title: 'Online Links',  desc: 'LinkedIn, GitHub, Portfolio' },
  { id: 'resume',   icon: HiOutlineDocumentText,  title: 'Resume',        desc: 'Upload your latest resume' },
]

const EXP_LEVELS = [
  { value: 'fresher', label: 'Fresher / Student' },
  { value: 'junior',  label: 'Junior (0–2 yrs)' },
  { value: 'mid',     label: 'Mid-Level (2–5 yrs)' },
  { value: 'senior',  label: 'Senior (5–10 yrs)' },
  { value: 'lead',    label: 'Lead / Principal (10+ yrs)' },
]

const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Hybrid', 'Contract', 'Internship']

// ── Tag input ───────────────────────────────────────────────────────────────
function TagInput({ label, tags, setTags, placeholder }) {
  const [input, setInput] = useState('')

  const add = v => {
    const t = v.trim()
    if (t && !tags.includes(t)) setTags([...tags, t])
    setInput('')
  }

  const onKey = e => {
    if (['Enter', ',', 'Tab'].includes(e.key)) {
      e.preventDefault()
      add(input)
    }
    if (e.key === 'Backspace' && !input && tags.length) {
      setTags(tags.slice(0, -1))
    }
  }

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap gap-1.5 min-h-[42px] w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all">
        {tags.map(t => (
          <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-medium">
            {t}
            <button type="button" onClick={() => setTags(tags.filter(x => x !== t))}>
              <HiOutlineX className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} onBlur={() => input && add(input)}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none" />
      </div>
      <p className="text-xs text-gray-400 mt-1">Press Enter or comma to add</p>
    </div>
  )
}

// ── Step panels ─────────────────────────────────────────────────────────────
function BasicInfoStep({ data, update }) {
  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name *</label>
          <input value={data.full_name} onChange={e => update('full_name', e.target.value)}
            placeholder="Arjun Sharma" className="input" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input value={data.phone} onChange={e => update('phone', e.target.value)}
            placeholder="+91 98765 43210" className="input" />
        </div>
      </div>
      <div>
        <label className="label">Bio</label>
        <textarea value={data.bio} onChange={e => update('bio', e.target.value)}
          rows={3} placeholder="Tell us about yourself in 2-3 sentences…"
          className="input resize-none" />
      </div>
    </div>
  )
}

function EducationStep({ data, update }) {
  const years = Array.from({ length: 2035 - 1980 + 1 }, (_, i) => 2035 - i)
  return (
    <div className="space-y-5">
      <div>
        <label className="label">Degree *</label>
        <input value={data.degree} onChange={e => update('degree', e.target.value)}
          placeholder="B.Tech Computer Science" className="input" />
      </div>
      <div>
        <label className="label">College / University *</label>
        <input value={data.college} onChange={e => update('college', e.target.value)}
          placeholder="IIT Bombay" className="input" />
      </div>
      <div>
        <label className="label">Graduation Year *</label>
        <select value={data.graduation_year} onChange={e => update('graduation_year', Number(e.target.value))}
          className="input">
          <option value="">Select year</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    </div>
  )
}

function ExperienceStep({ data, update }) {
  return (
    <div className="space-y-5">
      <div>
        <label className="label">Experience Level *</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {EXP_LEVELS.map(el => (
            <button key={el.value} type="button" onClick={() => update('experience_level', el.value)}
              className={`px-4 py-3 rounded-xl text-sm font-medium border text-left transition-all
                ${data.experience_level === el.value
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-brand-300'}`}>
              {el.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Years of Experience</label>
          <input type="number" min={0} max={50} value={data.years_of_experience}
            onChange={e => update('years_of_experience', Number(e.target.value))}
            className="input" />
        </div>
        <div>
          <label className="label">Current Role</label>
          <input value={data.current_role} onChange={e => update('current_role', e.target.value)}
            placeholder="Software Engineer" className="input" />
        </div>
      </div>
      <div>
        <label className="label">Current Company</label>
        <input value={data.current_company} onChange={e => update('current_company', e.target.value)}
          placeholder="TCS, Infosys… or N/A" className="input" />
      </div>
    </div>
  )
}

function SkillsStep({ data, update }) {
  return (
    <div className="space-y-5">
      <TagInput label="Skills *" tags={data.skills} setTags={v => update('skills', v)}
        placeholder="React, Python, AWS…" />
      <TagInput label="Preferred Roles *" tags={data.preferred_roles} setTags={v => update('preferred_roles', v)}
        placeholder="Frontend Engineer, SDE-1…" />
      <TagInput label="Preferred Locations" tags={data.preferred_locations} setTags={v => update('preferred_locations', v)}
        placeholder="Bangalore, Remote…" />
      <div>
        <label className="label">Preferred Job Types</label>
        <div className="flex flex-wrap gap-2">
          {JOB_TYPES.map(t => (
            <button key={t} type="button" onClick={() => {
              const updated = data.preferred_job_types.includes(t)
                ? data.preferred_job_types.filter(x => x !== t)
                : [...data.preferred_job_types, t]
              update('preferred_job_types', updated)
            }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all
                ${data.preferred_job_types.includes(t)
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-brand-300'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Expected Salary Min (₹)</label>
          <input type="number" value={data.expected_salary_min} onChange={e => update('expected_salary_min', Number(e.target.value))}
            placeholder="500000" className="input" />
        </div>
        <div>
          <label className="label">Expected Salary Max (₹)</label>
          <input type="number" value={data.expected_salary_max} onChange={e => update('expected_salary_max', Number(e.target.value))}
            placeholder="1500000" className="input" />
        </div>
      </div>
    </div>
  )
}

function LinksStep({ data, update }) {
  return (
    <div className="space-y-4">
      {[
        { key: 'linkedin_url',  label: 'LinkedIn URL',  placeholder: 'https://linkedin.com/in/username' },
        { key: 'github_url',    label: 'GitHub URL',    placeholder: 'https://github.com/username' },
        { key: 'portfolio_url', label: 'Portfolio URL', placeholder: 'https://yourwebsite.com' },
      ].map(f => (
        <div key={f.key}>
          <label className="label">{f.label}</label>
          <input value={data[f.key]} onChange={e => update(f.key, e.target.value)}
            placeholder={f.placeholder} className="input" type="url" />
        </div>
      ))}
    </div>
  )
}

function ResumeStep({ resumeFile, setResumeFile, existingResume }) {
  const inputRef = useRef()

  const onDrop = e => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) setResumeFile(file)
  }

  return (
    <div className="space-y-4">
      {existingResume && !resumeFile && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <HiOutlineCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-800 dark:text-green-200">Resume uploaded</p>
            <p className="text-xs text-green-600 dark:text-green-400">{existingResume}</p>
          </div>
        </div>
      )}

      <div onDrop={onDrop} onDragOver={e => e.preventDefault()}
        onClick={() => inputRef.current.click()}
        className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl p-10 text-center cursor-pointer hover:border-brand-400 dark:hover:border-brand-500 transition-colors group">
        <HiOutlineUpload className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3 group-hover:text-brand-400 transition-colors" />
        {resumeFile ? (
          <div>
            <p className="font-medium text-gray-900 dark:text-white text-sm">{resumeFile.name}</p>
            <p className="text-xs text-gray-400 mt-1">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Drop your resume here, or <span className="text-brand-600 dark:text-brand-400">browse</span></p>
            <p className="text-xs text-gray-400 mt-1">PDF or DOCX — max 5 MB</p>
          </>
        )}
        <input ref={inputRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
          onChange={e => e.target.files[0] && setResumeFile(e.target.files[0])} />
      </div>

      {resumeFile && (
        <button type="button" onClick={() => setResumeFile(null)}
          className="text-sm text-red-500 hover:underline">
          Remove file
        </button>
      )}
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function ProfileSetupPage() {
  const { profile, refreshProfile, updateMockProfile } = useAuth()
  const isMockMode = !firebaseReady
  const navigate = useNavigate()

  const [step, setStep]       = useState(0)
  const [saving, setSaving]   = useState(false)
  const [resumeFile, setResumeFile] = useState(null)

  const [data, setData] = useState({
    full_name: '', phone: '', bio: '',
    degree: '', college: '', graduation_year: '',
    experience_level: 'fresher', years_of_experience: 0,
    current_role: '', current_company: '',
    skills: [], preferred_roles: [], preferred_locations: [], preferred_job_types: [],
    expected_salary_min: '', expected_salary_max: '',
    linkedin_url: '', github_url: '', portfolio_url: '',
  })

  // Pre-fill from existing profile
  useEffect(() => {
    if (profile) {
      setData(prev => ({
        ...prev,
        full_name:            profile.full_name            ?? '',
        phone:                profile.phone                ?? '',
        bio:                  profile.bio                  ?? '',
        degree:               profile.degree               ?? '',
        college:              profile.college              ?? '',
        graduation_year:      profile.graduation_year      ?? '',
        experience_level:     profile.experience_level     ?? 'fresher',
        years_of_experience:  profile.years_of_experience  ?? 0,
        current_role:         profile.current_role         ?? '',
        current_company:      profile.current_company      ?? '',
        skills:               profile.skills               ?? [],
        preferred_roles:      profile.preferred_roles      ?? [],
        preferred_locations:  profile.preferred_locations  ?? [],
        preferred_job_types:  profile.preferred_job_types  ?? [],
        expected_salary_min:  profile.expected_salary_min  ?? '',
        expected_salary_max:  profile.expected_salary_max  ?? '',
        linkedin_url:         profile.linkedin_url         ?? '',
        github_url:           profile.github_url           ?? '',
        portfolio_url:        profile.portfolio_url        ?? '',
      }))
    }
  }, [profile])

  const update = (key, val) => setData(d => ({ ...d, [key]: val }))

  const isLastStep = step === STEPS.length - 1

  const save = async () => {
    setSaving(true)
    try {
      if (isMockMode) {
        // ── Mock mode: persist locally, no backend call ──────────────────────
        updateMockProfile({ ...data })
        toast.success('Profile saved!')
        if (isLastStep) {
          navigate('/dashboard', { replace: true })
        } else {
          setStep(s => s + 1)
        }
        return
      }

      // ── Real mode: call backend ──────────────────────────────────────────
      const payload = { ...data }
      if (!payload.graduation_year)     delete payload.graduation_year
      if (!payload.expected_salary_min) delete payload.expected_salary_min
      if (!payload.expected_salary_max) delete payload.expected_salary_max

      await api.put('/users/me/profile', payload)

      if (resumeFile) {
        const fd = new FormData()
        fd.append('file', resumeFile)
        await api.post('/users/me/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }

      await refreshProfile()
      toast.success('Profile saved!')

      if (isLastStep) {
        navigate('/dashboard', { replace: true })
      } else {
        setStep(s => s + 1)
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const renderStep = () => {
    switch (STEPS[step].id) {
      case 'basic':      return <BasicInfoStep      data={data} update={update} />
      case 'education':  return <EducationStep      data={data} update={update} />
      case 'experience': return <ExperienceStep     data={data} update={update} />
      case 'skills':     return <SkillsStep         data={data} update={update} />
      case 'links':      return <LinksStep          data={data} update={update} />
      case 'resume':     return <ResumeStep resumeFile={resumeFile} setResumeFile={setResumeFile} existingResume={profile?.resume_filename} />
      default:           return null
    }
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Profile Setup</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Complete your profile to get personalised AI job recommendations.</p>
        {/* Progress bar */}
        <div className="mt-5 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full"
            initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">Step {step + 1} of {STEPS.length}</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Step sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            {STEPS.map((s, i) => (
              <button key={s.id} type="button" onClick={() => i < step && setStep(i)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left
                  ${i === step ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 font-medium'
                  : i < step ? 'text-green-600 dark:text-green-400 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'
                  : 'text-gray-400 dark:text-gray-600 cursor-default'}`}>
                {i < step ? (
                  <HiOutlineCheckCircle className="w-5 h-5 flex-shrink-0" />
                ) : (
                  <s.icon className="w-5 h-5 flex-shrink-0" />
                )}
                <span className="hidden lg:block">{s.title}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-800">
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                {(() => { const Icon = STEPS[step].icon; return <Icon className="w-5 h-5 text-brand-600 dark:text-brand-400" /> })()}
              </div>
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">{STEPS[step].title}</h2>
                <p className="text-xs text-gray-400">{STEPS[step].desc}</p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
                {renderStep()}
              </motion.div>
            </AnimatePresence>

            {/* Actions */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setStep(s => s - 1)} disabled={step === 0}
                className="btn-secondary gap-2 disabled:opacity-40">
                <HiOutlineChevronLeft className="w-4 h-4" /> Back
              </button>
              <button type="button" onClick={save} disabled={saving}
                className="btn-primary gap-2">
                {saving ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : isLastStep ? (
                  <><HiOutlineCheckCircle className="w-4 h-4" /> Finish Setup</>
                ) : (
                  <>Save & Continue <HiOutlineChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
