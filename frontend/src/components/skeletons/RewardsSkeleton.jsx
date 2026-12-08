/**
 * RewardsSkeleton - Skeleton for Rewards page
 */
export default function RewardsSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="space-y-3 animate-pulse">
        <div className="h-8 rounded-lg w-32" style={{ background: 'var(--surface-2)' }} />
        <div className="h-4 rounded w-48" style={{ background: 'var(--surface-2)' }} />
      </div>

      {/* Level card */}
      <div
        className="rounded-2xl p-8 space-y-6 animate-pulse"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <div className="h-6 rounded w-24" style={{ background: 'var(--surface-2)' }} />
            <div className="h-10 rounded w-40" style={{ background: 'var(--surface-2)' }} />
          </div>
          <div className="w-24 h-24 rounded-full" style={{ background: 'var(--surface-2)' }} />
        </div>
        <div className="space-y-2">
          <div className="h-3 rounded w-full" style={{ background: 'var(--surface-2)' }} />
          <div className="h-2 rounded-full w-full" style={{ background: 'var(--surface-2)' }} />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-xl p-5 space-y-3 animate-pulse"
            style={{ 
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              animationDelay: `${i * 0.05}s` 
            }}
          >
            <div className="h-4 rounded w-20" style={{ background: 'var(--surface-2)' }} />
            <div className="h-8 rounded w-16" style={{ background: 'var(--surface-2)' }} />
          </div>
        ))}
      </div>

      {/* Streak card */}
      <div
        className="rounded-xl p-6 space-y-4 animate-pulse"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="h-5 rounded w-32" style={{ background: 'var(--surface-2)' }} />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className="w-10 h-10 rounded-lg"
              style={{ background: 'var(--surface-2)' }}
            />
          ))}
        </div>
      </div>

      {/* Chart skeleton */}
      <div
        className="rounded-xl p-6 space-y-4 animate-pulse"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="h-5 rounded w-40" style={{ background: 'var(--surface-2)' }} />
        <div className="h-64 rounded-lg" style={{ background: 'var(--surface-2)' }} />
      </div>

      {/* List rows */}
      <div className="space-y-3">
        <div className="h-5 rounded w-32" style={{ background: 'var(--surface-2)' }} />
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 p-4 rounded-xl animate-pulse"
            style={{ 
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              animationDelay: `${i * 0.08}s` 
            }}
          >
            <div className="w-8 h-8 rounded-lg" style={{ background: 'var(--surface-2)' }} />
            <div className="flex-1 space-y-2">
              <div className="h-4 rounded w-1/3" style={{ background: 'var(--surface-2)' }} />
              <div className="h-3 rounded w-1/2" style={{ background: 'var(--surface-2)' }} />
            </div>
            <div className="h-6 rounded-full w-16" style={{ background: 'var(--xp-soft)' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
