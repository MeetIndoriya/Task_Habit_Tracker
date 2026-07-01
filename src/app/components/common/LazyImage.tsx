/**
 * LazyImage — Uses IntersectionObserver to defer image loading until the element
 * is near the viewport. Shows a shimmer skeleton placeholder while loading.
 */
import { useState, useRef, useEffect } from 'react';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Distance from viewport edge to start loading (default: '200px') */
  rootMargin?: string;
  /** Shimmer placeholder aspect ratio class (e.g. 'aspect-square') */
  aspectClass?: string;
}

export function LazyImage({
  src,
  alt,
  className = '',
  style,
  rootMargin = '200px',
  aspectClass,
  ...props
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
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

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${aspectClass || ''}`} style={style}>
      {/* Shimmer placeholder */}
      {!isLoaded && (
        <div
          className="absolute inset-0 skeleton-shimmer rounded-inherit"
          aria-hidden="true"
        />
      )}

      {/* Actual image — only starts loading when in view */}
      {isInView && (
        <img
          src={src}
          alt={alt}
          className={`transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${className}`}
          style={style}
          onLoad={() => setIsLoaded(true)}
          {...props}
        />
      )}
    </div>
  );
}
