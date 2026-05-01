import React from 'react';

interface RhythmLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: string;
  className?: string;
}

export function RhythmLogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="rg1" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <linearGradient id="rg2" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {/* Background rounded rect */}
      <rect width="36" height="36" rx="10" fill="url(#rg1)" />
      {/* Waveform / rhythm bars */}
      <rect x="6" y="14" width="3" height="8" rx="1.5" fill="white" opacity="0.6" />
      <rect x="11" y="10" width="3" height="16" rx="1.5" fill="white" opacity="0.85" />
      <rect x="16" y="7" width="3" height="22" rx="1.5" fill="white" />
      <rect x="21" y="11" width="3" height="14" rx="1.5" fill="white" opacity="0.85" />
      <rect x="26" y="15" width="3" height="7" rx="1.5" fill="white" opacity="0.6" />
    </svg>
  );
}

export function RhythmLogo({ size = 36, showText = true, textSize = '1.2rem', className = '' }: RhythmLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <RhythmLogoMark size={size} />
      {showText && (
        <span
          style={{
            fontSize: textSize,
            fontWeight: 800,
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
          }}
        >
          Rhythm
        </span>
      )}
    </div>
  );
}
