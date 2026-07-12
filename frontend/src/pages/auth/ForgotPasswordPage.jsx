import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { HiOutlineMail, HiArrowLeft } from 'react-icons/hi'
import { useAuth } from '../../contexts/AuthContext'
import AuthCard from '../../components/auth/AuthCard'

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth()
  const [email, setEmail]   = useState('')
  const [sent, setSent]     = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await forgotPassword(email)
      setSent(true)
      toast.success('Reset email sent!')
    } catch {
      toast.error('Failed to send reset email. Check the address.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <AuthCard title="Check your inbox" subtitle="We've sent a password reset link to your email">
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-4">
            <HiOutlineMail className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            We sent a reset link to <strong className="text-gray-900 dark:text-white">{email}</strong>.
            Check your spam folder if you don't see it.
          </p>
          <button onClick={() => setSent(false)} className="btn-outline w-full justify-center">
            Try another email
          </button>
          <Link to="/login" className="btn-secondary w-full justify-center mt-3">
            Back to Login
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Forgot your password?" subtitle="Enter your email and we'll send you a reset link">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <div className="relative">
            <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@company.com" required className="input pl-10" />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
          {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send Reset Link'}
        </button>
      </form>

      <Link to="/login" className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors mt-6">
        <HiArrowLeft className="w-4 h-4" /> Back to Login
      </Link>
    </AuthCard>
  )
}
