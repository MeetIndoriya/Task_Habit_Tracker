import React from 'react';

interface RhythmLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: string;
  className?: string;
}

export function RhythmLogoMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`logo-interactive icon-shine inline-flex rounded-xl overflow-hidden ${className}`} style={{ width: size, height: size }}>
      <img
        src="/habitry-logo.png"
        alt="Habitry Logo"
        width={size}
        height={size}
        style={{ borderRadius: size * 0.22, objectFit: 'cover', flexShrink: 0 }}
      />
    </div>
  );
}

export function RhythmLogo({ size = 36, showText = true, textSize = '1.2rem', className = '' }: RhythmLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <RhythmLogoMark size={size} />
      {showText && (
        <span
          className="logo-text"
          style={{
            fontSize: textSize,
            fontWeight: 800,
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            background: 'linear-gradient(135deg, var(--accent, #00ed64), var(--brand-green-dark, #00684a))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}
        >
          Habitry
        </span>
      )}
    </div>
  );
}
