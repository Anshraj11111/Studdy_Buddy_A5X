/**
 * ResourcesSkeleton - Light-styled skeleton for Resources page
 * Resources page uses white background intentionally
 */
export default function ResourcesSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="h-8 bg-slate-200 rounded-lg w-48 mb-2 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded w-64 animate-pulse" />
      </div>

      {/* Filters skeleton */}
      <div className="flex gap-3 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-10 bg-slate-200 rounded-lg w-24 animate-pulse" />
        ))}
      </div>

      {/* Course cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            style={{ animation: `pulse 2s ease-in-out infinite ${i * 0.1}s` }}
          >
            {/* Thumbnail */}
            <div className="aspect-video bg-slate-200" />

            {/* Content */}
            <div className="p-5 space-y-3">
              {/* Title */}
              <div className="h-5 bg-slate-200 rounded w-3/4" />

              {/* Description */}
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
              </div>

              {/* Tags */}
              <div className="flex gap-2">
                <div className="h-6 bg-slate-100 rounded-full w-16" />
                <div className="h-6 bg-slate-100 rounded-full w-20" />
              </div>

              {/* Footer */}
              <div className="pt-3 flex items-center justify-between">
                <div className="h-4 bg-slate-100 rounded w-20" />
                <div className="h-9 bg-indigo-100 rounded-lg w-32" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * CourseDetailSkeleton - Skeleton for course detail view
 */
export function CourseDetailSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-8 space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-2/3" />
          <div className="h-4 bg-slate-100 rounded w-1/2" />
          <div className="flex gap-3">
            <div className="h-8 bg-slate-100 rounded-full w-20" />
            <div className="h-8 bg-slate-100 rounded-full w-24" />
          </div>
        </div>

        {/* Modules */}
        <div className="p-8 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-slate-200 rounded-xl p-5 space-y-3 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="space-y-2">
                <div className="h-12 bg-slate-100 rounded-lg" />
                <div className="h-12 bg-slate-100 rounded-lg" />
                <div className="h-12 bg-slate-100 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
