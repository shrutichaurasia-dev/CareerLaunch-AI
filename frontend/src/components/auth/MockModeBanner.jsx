import { useAuth } from '../../contexts/AuthContext'
import { HiOutlineInformationCircle } from 'react-icons/hi'

export default function MockModeBanner() {
  const { isMockMode } = useAuth()
  if (!isMockMode) return null

  return (
    <div className="mx-4 mt-4 sm:mx-auto sm:max-w-md">
      <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200">
        <HiOutlineInformationCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="text-sm">
          <strong>Mock Auth Mode</strong> — Firebase is not configured.
          Any email &amp; password will log you in as a demo user.
          <a
            href="https://github.com/your-repo#firebase-setup"
            className="underline ml-1"
            target="_blank"
            rel="noopener noreferrer"
          >
            Set up Firebase →
          </a>
        </div>
      </div>
    </div>
  )
}
