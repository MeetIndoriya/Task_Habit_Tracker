/**
 * LazySection — Defers rendering of heavy sections until they scroll into view.
 * Shows a skeleton placeholder until the component enters the viewport.
 * Useful for charts, heatmaps, and other computation-heavy components.
 */
import { useState, useRef, useEffect, type ReactNode } from 'react';

interface LazySectionProps {
  children: ReactNode;
  /** Skeleton fallback shown while out of view */
  fallback?: ReactNode;
  /** Distance from viewport to start rendering (default: '300px') */
  rootMargin?: string;
  /** Minimum height for the placeholder to prevent layout shifts */
  minHeight?: number | string;
  /** Optional class for the container */
  className?: string;
}

export function LazySection({
  children,
  fallback,
  rootMargin = '300px',
  minHeight,
  className = '',
}: LazySectionProps) {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  if (isInView) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{ minHeight: minHeight || 'auto' }}
    >
      {fallback || (
        <div
          className="skeleton-shimmer rounded-2xl"
          style={{ height: minHeight || 200 }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
