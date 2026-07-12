import { motion } from 'framer-motion'

export default function Spinner({ size = 'md', className = '' }) {
  const sz = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size]
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`${sz} border-3 border-gray-200 dark:border-gray-700 border-t-brand-600 rounded-full animate-spin`} />
    </div>
  )
}
