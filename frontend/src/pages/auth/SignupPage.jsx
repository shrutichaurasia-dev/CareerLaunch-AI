import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FcGoogle } from 'react-icons/fc'
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi'
import { useAuth } from '../../contexts/AuthContext'
import AuthCard from '../../components/auth/AuthCard'

const passwordRules = [
  { label: 'At least 8 characters', test: v => v.length >= 8 },
  { label: 'One uppercase letter',  test: v => /[A-Z]/.test(v) },
  { label: 'One number',            test: v => /\d/.test(v) },
]

export default function SignupPage() {
  const { signupEmail, loginGoogle } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]       = useState({ full_name: '', email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed]   = useState(false)

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleEmail = async e => {
    e.preventDefault()
    if (!agreed) { toast.error('Please accept the Terms of Service'); return }
    setLoading(true)
    try {
      await signupEmail(form.email, form.password, form.full_name)
      toast.success('Account created! Please verify your email.')
      navigate('/verify-email', { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      await loginGoogle()
      toast.success('Signed up with Google!')
      navigate('/profile/setup', { replace: true })
    } catch {
      toast.error('Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard title="Create your account" subtitle="Start your AI-powered job search — it's free">
      {/* Google */}
      <button onClick={handleGoogle} disabled={loading}
        className="btn-secondary w-full justify-center gap-3 mb-5 py-3">
        <FcGoogle className="w-5 h-5" />
        Sign up with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <hr className="flex-1 border-gray-200 dark:border-gray-700" />
        <span className="text-xs text-gray-400 font-medium">OR</span>
        <hr className="flex-1 border-gray-200 dark:border-gray-700" />
      </div>

      <form onSubmit={handleEmail} className="space-y-4">
        {/* Name */}
        <div>
          <label className="label">Full Name</label>
          <div className="relative">
            <HiOutlineUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input type="text" name="full_name" placeholder="Arjun Sharma"
              value={form.full_name} onChange={onChange} required
              className="input pl-10" />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input type="email" name="email" placeholder="you@company.com"
              value={form.email} onChange={onChange} required
              className="input pl-10" />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input type={showPwd ? 'text' : 'password'} name="password" placeholder="Create a strong password"
              value={form.password} onChange={onChange} required
              className="input pl-10 pr-10" />
            <button type="button" onClick={() => setShowPwd(s => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPwd ? <HiOutlineEyeOff className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
            </button>
          </div>

          {/* Password strength */}
          {form.password && (
            <div className="mt-2 space-y-1">
              {passwordRules.map(r => (
                <div key={r.label} className={`flex items-center gap-1.5 text-xs ${r.test(form.password) ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`}>
                  <span>{r.test(form.password) ? '✓' : '○'}</span>
                  {r.label}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Terms */}
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 flex-shrink-0" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            I agree to the{' '}
            <Link to="/terms" className="link">Terms of Service</Link> and{' '}
            <Link to="/privacy" className="link">Privacy Policy</Link>
          </span>
        </label>

        <button type="submit" disabled={loading || !agreed} className="btn-primary w-full justify-center py-3">
          {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="link">Sign in</Link>
      </p>
    </AuthCard>
  )
}
