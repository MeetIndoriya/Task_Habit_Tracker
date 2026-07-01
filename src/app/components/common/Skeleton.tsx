/**
 * Skeleton Loading System
 * Uses CSS shimmer animations for better performance than framer-motion opacity pulses.
 * Provides page-specific skeleton layouts that mirror the actual page structure.
 */

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
  /** Use accent-colored shimmer variant */
  accent?: boolean;
}

export function Skeleton({ className = '', style, accent }: SkeletonProps) {
  return (
    <div
      className={`rounded-2xl ${accent ? 'skeleton-shimmer-accent' : 'skeleton-shimmer'} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          className="h-3 rounded-lg"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonCircle({ size = 40 }: { size?: number }) {
  return (
    <Skeleton
      className="rounded-full flex-shrink-0"
      style={{ width: size, height: size }}
    />
  );
}

/* ── Page Skeletons ─────────────────────────────────── */

export function DashboardSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 skeleton-container" role="status" aria-label="Loading dashboard">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <Skeleton className="w-32 h-4 rounded-lg" />
          <Skeleton className="w-64 h-10 rounded-xl" accent />
          <Skeleton className="w-48 h-4 rounded-lg" />
        </div>
        <Skeleton className="hidden md:block w-32 h-10 rounded-xl" accent />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <Skeleton className="w-20 h-3 rounded-lg" />
                <Skeleton className="w-14 h-7 rounded-lg" />
                <Skeleton className="w-24 h-3 rounded-lg" />
              </div>
              <SkeletonCircle size={40} />
            </div>
            <Skeleton className="h-0.5 w-full mt-3 rounded-full" accent />
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Habits */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <Skeleton className="w-32 h-5 rounded-lg" />
            <div className="flex items-center gap-2">
              <Skeleton className="w-20 h-1.5 rounded-full" accent />
              <Skeleton className="w-8 h-3 rounded-lg" />
            </div>
          </div>
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Skeleton className="w-12 h-12 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="w-32 h-4 rounded-lg" />
                <Skeleton className="w-48 h-3 rounded-lg" />
              </div>
              <SkeletonCircle size={28} />
            </div>
          ))}
        </div>

        {/* Side Panel */}
        <div className="space-y-5">
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-28 h-4 rounded-lg mb-4" />
            <Skeleton className="h-[120px] rounded-xl" />
          </div>
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-20 h-3 rounded-lg mb-3" />
            <div className="flex items-center gap-3">
              <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="w-24 h-4 rounded-lg" />
                <Skeleton className="w-16 h-3 rounded-lg" />
              </div>
            </div>
          </div>
          <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-24 h-4 rounded-lg mb-3" />
            {[1, 2].map(i => (
              <div key={i} className="flex items-center gap-3 py-2.5">
                <SkeletonCircle size={16} />
                <Skeleton className="w-24 h-3 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HabitsPageSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6 skeleton-container" role="status" aria-label="Loading habits">
      <div className="flex items-start justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="w-36 h-8 rounded-xl" accent />
          <Skeleton className="w-40 h-4 rounded-lg" />
        </div>
        <Skeleton className="w-28 h-10 rounded-xl" accent />
      </div>

      {/* Search + Filters */}
      <Skeleton className="w-full h-10 rounded-xl" />
      <div className="flex items-center gap-2 flex-wrap">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="w-20 h-8 rounded-xl" />
        ))}
        <div className="ml-auto flex gap-0">
          <Skeleton className="w-10 h-10 rounded-l-xl" />
          <Skeleton className="w-10 h-10 rounded-r-xl" />
        </div>
      </div>

      {/* Category chips */}
      <div className="flex gap-2 overflow-hidden">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <Skeleton key={i} className="w-16 h-7 rounded-full flex-shrink-0" />
        ))}
      </div>

      {/* Habit cards grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="w-10 h-10 rounded-xl flex-shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="w-24 h-4 rounded-lg" />
                <Skeleton className="w-16 h-3 rounded-lg" />
              </div>
            </div>
            <Skeleton className="w-full h-1.5 rounded-full" accent />
            <div className="flex justify-between mt-3">
              <Skeleton className="w-16 h-3 rounded-lg" />
              <Skeleton className="w-10 h-3 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarPageSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6 skeleton-container" role="status" aria-label="Loading calendar">
      <div className="mb-8 space-y-2">
        <Skeleton className="w-36 h-8 rounded-xl" accent />
        <Skeleton className="w-52 h-4 rounded-lg" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Month nav */}
          <div className="flex items-center justify-between mb-4">
            <SkeletonCircle size={32} />
            <Skeleton className="w-36 h-6 rounded-lg" />
            <SkeletonCircle size={32} />
          </div>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {Array.from({ length: 7 }, (_, i) => (
              <Skeleton key={i} className="h-4 rounded" />
            ))}
          </div>
          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }, (_, i) => (
              <Skeleton key={i} className="rounded-xl" style={{ height: 52 }} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-16 h-3 rounded-lg mb-1" />
            <Skeleton className="w-36 h-5 rounded-lg mb-3" />
            <Skeleton className="w-full h-1.5 rounded-full mb-2" accent />
            <Skeleton className="w-24 h-3 rounded-lg" />
            <div className="space-y-3 mt-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <Skeleton className="w-8 h-8 rounded-lg flex-shrink-0" />
                  <Skeleton className="w-24 h-3 rounded-lg flex-1" />
                  <SkeletonCircle size={24} />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-28 h-3 rounded-lg mb-4" />
            {[1, 2, 3].map(i => (
              <div key={i} className="mb-3">
                <div className="flex justify-between mb-1">
                  <Skeleton className="w-20 h-3 rounded-lg" />
                  <Skeleton className="w-8 h-3 rounded-lg" />
                </div>
                <Skeleton className="w-full h-1 rounded-full" accent />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AnalyticsPageSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6 skeleton-container" role="status" aria-label="Loading analytics">
      <div className="mb-8 space-y-2">
        <Skeleton className="w-36 h-8 rounded-xl" accent />
        <Skeleton className="w-56 h-4 rounded-lg" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Skeleton className="w-20 h-3 rounded-lg" />
                <Skeleton className="w-12 h-7 rounded-lg" />
              </div>
              <Skeleton className="w-9 h-9 rounded-xl flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {[1, 2].map(i => (
          <div key={i} className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-36 h-4 rounded-lg mb-4" />
            <Skeleton className="w-full h-[200px] rounded-xl" />
          </div>
        ))}
      </div>

      {/* Bottom charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Skeleton className="w-40 h-4 rounded-lg mb-5" />
          <Skeleton className="w-full h-[220px] rounded-xl" />
        </div>
        <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <Skeleton className="w-32 h-4 rounded-lg mb-4" />
          <Skeleton className="w-full h-[180px] rounded-xl" />
          <div className="space-y-2 mt-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-2">
                <SkeletonCircle size={8} />
                <Skeleton className="w-20 h-3 rounded-lg flex-1" />
                <Skeleton className="w-8 h-3 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Streaks section */}
      <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2 mb-5">
          <SkeletonCircle size={16} />
          <Skeleton className="w-24 h-4 rounded-lg" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Skeleton className="w-4 h-4 rounded flex-shrink-0" />
                <Skeleton className="w-20 h-3 rounded-lg" />
              </div>
              <Skeleton className="w-12 h-7 rounded-lg mb-1" />
              <Skeleton className="w-16 h-3 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HabitDetailSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto skeleton-container" role="status" aria-label="Loading habit detail">
      {/* Back + Actions */}
      <div className="flex items-center justify-between mb-6">
        <Skeleton className="w-16 h-4 rounded-lg" />
        <div className="flex gap-2">
          <Skeleton className="w-20 h-9 rounded-xl" />
          <Skeleton className="w-24 h-9 rounded-xl" />
        </div>
      </div>

      {/* Hero Card */}
      <div className="rounded-3xl p-6 md:p-8 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <Skeleton className="w-20 h-20 rounded-2xl flex-shrink-0" accent />
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="w-40 h-7 rounded-lg" />
              <Skeleton className="w-16 h-5 rounded-full" />
            </div>
            <Skeleton className="w-56 h-4 rounded-lg" />
            <div className="flex items-center gap-4">
              <Skeleton className="w-24 h-6 rounded-lg" accent />
              <Skeleton className="w-20 h-4 rounded-lg" />
              <Skeleton className="w-20 h-4 rounded-lg" />
            </div>
          </div>
          <div className="flex gap-4">
            {[1, 2].map(i => (
              <div key={i} className="text-center">
                <SkeletonCircle size={56} />
                <Skeleton className="w-6 h-3 rounded-lg mx-auto mt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Last 14 days */}
      <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Skeleton className="w-24 h-4 rounded-lg mb-4" />
        <div className="flex gap-1.5 overflow-hidden">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="flex flex-col items-center flex-shrink-0 gap-1">
              <Skeleton className="w-6 h-3 rounded" />
              <Skeleton className="w-8 h-8 rounded-lg" />
              <Skeleton className="w-4 h-3 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap */}
      <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Skeleton className="w-28 h-4 rounded-lg mb-4" />
        <Skeleton className="w-full h-[100px] rounded-xl" />
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {[1, 2].map(i => (
          <div key={i} className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-2 mb-4">
              <Skeleton className="w-4 h-4 rounded flex-shrink-0" />
              <Skeleton className="w-32 h-4 rounded-lg" />
            </div>
            <Skeleton className="w-full h-[180px] rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPageSkeleton() {
  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto skeleton-container" role="status" aria-label="Loading settings">
      <div className="mb-8 space-y-2">
        <Skeleton className="w-28 h-8 rounded-xl" accent />
        <Skeleton className="w-56 h-4 rounded-lg" />
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-5">
          <Skeleton className="w-16 h-16 rounded-2xl flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="w-32 h-5 rounded-lg" />
            <Skeleton className="w-44 h-4 rounded-lg" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="text-center space-y-1">
              <Skeleton className="w-8 h-6 rounded-lg mx-auto" />
              <Skeleton className="w-16 h-3 rounded-lg mx-auto" />
            </div>
          ))}
        </div>
      </div>

      {/* Settings Sections */}
      {[1, 2, 3].map(s => (
        <div key={s} className="mb-6">
          <Skeleton className="w-20 h-3 rounded-lg mb-3 ml-1" />
          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {[1, 2].map(r => (
              <div key={r} className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                <Skeleton className="w-9 h-9 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="w-28 h-4 rounded-lg" />
                  <Skeleton className="w-40 h-3 rounded-lg" />
                </div>
                <Skeleton className="w-11 h-6 rounded-full flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
