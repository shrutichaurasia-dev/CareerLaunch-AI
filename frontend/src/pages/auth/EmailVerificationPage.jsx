import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineMail, HiOutlineCheckCircle, HiArrowRight } from 'react-icons/hi'
import AuthCard from '../../components/auth/AuthCard'
import { auth, firebaseReady } from '../../config/firebase'
import { useAuth } from '../../contexts/AuthContext'

export default function EmailVerificationPage() {
  const navigate = useNavigate()
  const { isMockMode } = useAuth()
  const [cooldown, setCooldown] = useState(0)
  const [verified, setVerified] = useState(false)

  // In mock mode, just show the "already verified" screen immediately
  useEffect(() => {
    if (isMockMode) {
      setVerified(true)
    }
  }, [isMockMode])

  // Poll for Firebase email verification
  useEffect(() => {
    if (!firebaseReady || isMockMode) return
    const id = setInterval(async () => {
      const user = auth?.currentUser
      if (user) {
        await user.reload()
        if (user.emailVerified) {
          setVerified(true)
          clearInterval(id)
        }
      }
    }, 3000)
    return () => clearInterval(id)
  }, [isMockMode])

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return
    const id = setInterval(() => setCooldown(c => c - 1), 1000)
    return () => clearInterval(id)
  }, [cooldown])

  const resend = async () => {
    if (!firebaseReady) { toast.success('Mock mode — no email sent.'); return }
    const { sendEmailVerification } = await import('firebase/auth')
    const user = auth?.currentUser
    if (!user) { toast.error('No active session'); return }
    try {
      await sendEmailVerification(user)
      setCooldown(60)
      toast.success('Verification email resent!')
    } catch {
      toast.error('Too many requests. Please try again later.')
    }
  }

  if (verified) {
    return (
      <AuthCard title="Email Verified!" subtitle="Your account is now active">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="text-center py-4">
          <div className="w-20 h-20 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mx-auto mb-6">
            <HiOutlineCheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            {isMockMode
              ? 'Mock mode — your demo account is ready to use.'
              : 'Your email has been verified. Set up your profile to get personalised job recommendations.'}
          </p>
          <Link to="/profile/setup" className="btn-primary w-full justify-center py-3">
            Set Up Profile <HiArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Verify your email" subtitle="We sent a verification link to your email">
      <div className="text-center py-2">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mx-auto mb-6">
          <HiOutlineMail className="w-8 h-8 text-brand-500" />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
          Please click the link in your email to verify your account.
          The page will update automatically once verified.
        </p>

        <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl mb-6">
          <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-sm text-gray-500 dark:text-gray-400">Waiting for verification…</span>
        </div>

        <button onClick={resend} disabled={cooldown > 0}
          className="btn-outline w-full justify-center mb-3">
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Verification Email'}
        </button>
        <Link to="/login" className="btn-secondary w-full justify-center">Back to Login</Link>
      </div>
    </AuthCard>
  )
}
