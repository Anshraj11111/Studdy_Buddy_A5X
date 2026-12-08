/**
 * ChatsSkeleton - Skeleton for Chats list page
 */
export default function ChatsSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="space-y-3 animate-pulse">
        <div className="h-8 rounded-lg w-32" style={{ background: 'var(--surface-2)' }} />
        <div className="h-4 rounded w-48" style={{ background: 'var(--surface-2)' }} />
      </div>

      {/* Search */}
      <div className="h-12 rounded-lg animate-pulse" style={{ background: 'var(--surface)' }} />

      {/* Chat rows */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 p-4 rounded-xl animate-pulse"
            style={{ 
              background: 'var(--surface)',
              animationDelay: `${i * 0.1}s` 
            }}
          >
            {/* Avatar */}
            <div className="w-14 h-14 rounded-full flex-shrink-0" style={{ background: 'var(--surface-2)' }} />

            {/* Content */}
            <div className="flex-1 space-y-2">
              <div className="h-4 rounded w-1/3" style={{ background: 'var(--surface-2)' }} />
              <div className="h-3 rounded w-2/3" style={{ background: 'var(--surface-2)' }} />
            </div>

            {/* Meta */}
            <div className="space-y-2 items-end flex flex-col">
              <div className="h-3 rounded w-16" style={{ background: 'var(--surface-2)' }} />
              <div className="h-6 w-6 rounded-full" style={{ background: 'var(--surface-2)' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * ChatMessagesSkeleton - Skeleton for chat messages view
 */
export function ChatMessagesSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      {/* Header card */}
      <div className="rounded-xl p-5 animate-pulse" style={{ background: 'var(--surface)' }}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full" style={{ background: 'var(--surface-2)' }} />
          <div className="flex-1 space-y-2">
            <div className="h-4 rounded w-32" style={{ background: 'var(--surface-2)' }} />
            <div className="h-3 rounded w-20" style={{ background: 'var(--surface-2)' }} />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => {
          const isMe = i % 2 === 0;
          return (
            <div
              key={i}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className="max-w-sm rounded-2xl p-4 space-y-2 animate-pulse"
                style={{
                  background: isMe ? 'var(--accent-soft)' : 'var(--surface)',
                  animationDelay: `${i * 0.1}s`,
                }}
              >
                <div className="h-3 rounded w-48" style={{ background: isMe ? 'var(--accent)' : 'var(--surface-2)', opacity: 0.3 }} />
                <div className="h-3 rounded w-32" style={{ background: isMe ? 'var(--accent)' : 'var(--surface-2)', opacity: 0.3 }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
