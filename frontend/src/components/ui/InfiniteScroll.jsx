import { useEffect, useRef, useState, useCallback } from 'react'
import Spinner from './Spinner'

/**
 * Infinite scroll wrapper.
 * onLoadMore: async fn returning { hasMore: bool }
 */
export default function InfiniteScroll({ children, onLoadMore, hasMore = true, loading = false }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (!hasMore || loading) return
    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting) onLoadMore() },
      { threshold: 0.1, rootMargin: '200px' },
    )
    if (sentinelRef.current) observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [hasMore, loading, onLoadMore])

  return (
    <>
      {children}
      <div ref={sentinelRef} className="h-4" />
      {loading && <Spinner size="md" className="py-6" />}
      {!hasMore && !loading && (
        <p className="text-center text-xs text-gray-400 dark:text-gray-500 py-6">
          You've reached the end
        </p>
      )}
    </>
  )
}
