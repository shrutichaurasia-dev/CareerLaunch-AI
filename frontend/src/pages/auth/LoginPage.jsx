import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { FcGoogle } from 'react-icons/fc'
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi'
import { useAuth } from '../../contexts/AuthContext'
import AuthCard from '../../components/auth/AuthCard'

export default function LoginPage() {
  const { loginEmail, loginGoogle, isProfileComplete } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]     = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleEmail = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await loginEmail(form.email, form.password)
      toast.success('Welcome back!')
      navigate(user.is_profile_complete ? '/dashboard' : '/profile/setup', { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setLoading(true)
    try {
      await loginGoogle()
      toast.success('Signed in with Google!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error('Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to continue your job search"
    >
      {/* Google */}
      <button onClick={handleGoogle} disabled={loading}
        className="btn-secondary w-full justify-center gap-3 mb-5 py-3">
        <FcGoogle className="w-5 h-5" />
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <hr className="flex-1 border-gray-200 dark:border-gray-700" />
        <span className="text-xs text-gray-400 font-medium">OR</span>
        <hr className="flex-1 border-gray-200 dark:border-gray-700" />
      </div>

      <form onSubmit={handleEmail} className="space-y-4">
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
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs link">Forgot password?</Link>
          </div>
          <div className="relative">
            <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input type={showPwd ? 'text' : 'password'} name="password" placeholder="••••••••"
              value={form.password} onChange={onChange} required
              className="input pl-10 pr-10" />
            <button type="button" onClick={() => setShowPwd(s => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              {showPwd ? <HiOutlineEyeOff className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-1">
          {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
        Don't have an account?{' '}
        <Link to="/signup" className="link">Create one free</Link>
      </p>
    </AuthCard>
  )
}
