/**
 * DoubtsSkeleton - Skeleton for My Doubts page
 */
export default function DoubtsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="space-y-3 animate-pulse">
        <div className="h-8 rounded-lg w-40" style={{ background: 'var(--surface-2)' }} />
        <div className="h-4 rounded w-56" style={{ background: 'var(--surface-2)' }} />
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-10 rounded-lg w-24 animate-pulse"
            style={{ 
              background: 'var(--surface-2)',
              animationDelay: `${i * 0.05}s` 
            }}
          />
        ))}
      </div>

      {/* Doubt rows */}
      <div className="space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-xl p-5 space-y-3 animate-pulse"
            style={{ 
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              animationDelay: `${i * 0.1}s` 
            }}
          >
            {/* Header row */}
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="h-5 rounded w-3/4" style={{ background: 'var(--surface-2)' }} />
                <div className="h-3 rounded w-1/2" style={{ background: 'var(--surface-2)' }} />
              </div>
              <div className="h-6 rounded-full w-20" style={{ background: 'var(--accent-soft)' }} />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <div className="h-3 rounded w-full" style={{ background: 'var(--surface-2)' }} />
              <div className="h-3 rounded w-5/6" style={{ background: 'var(--surface-2)' }} />
            </div>

            {/* Footer */}
            <div className="flex items-center gap-3">
              <div className="h-6 rounded-full w-16" style={{ background: 'var(--accent-soft)' }} />
              <div className="h-3 rounded w-32" style={{ background: 'var(--surface-2)' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
