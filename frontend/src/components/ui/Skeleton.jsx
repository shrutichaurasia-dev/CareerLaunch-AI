export function SkeletonCard({ className = '' }) {
  return (
    <div className={`card p-5 animate-pulse ${className}`}>
      <div className="flex gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-lg w-3/4" />
          <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-lg w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-4/5" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-2/3" />
      </div>
      <div className="flex gap-2 mt-4 pt-3 border-t border-gray-50 dark:border-gray-800">
        {[1,2,3,4].map(i => (
          <div key={i} className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800" />
        ))}
        <div className="ml-auto w-20 h-8 rounded-lg bg-gray-100 dark:bg-gray-800" />
      </div>
    </div>
  )
}

export function SkeletonStat({ className = '' }) {
  return (
    <div className={`card p-5 animate-pulse ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 mb-3" />
      <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded-lg w-16 mb-2" />
      <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-20" />
    </div>
  )
}

export function SkeletonRow({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 py-3 animate-pulse ${className}`}>
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex-shrink-0" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3.5 bg-gray-100 dark:bg-gray-800 rounded w-2/3" />
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
      </div>
      <div className="w-16 h-6 rounded-full bg-gray-100 dark:bg-gray-800" />
    </div>
  )
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`animate-pulse space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className={`h-3 bg-gray-100 dark:bg-gray-800 rounded ${i === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  )
}
