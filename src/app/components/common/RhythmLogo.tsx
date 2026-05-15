import React from 'react';

interface RhythmLogoProps {
  size?: number;
  showText?: boolean;
  textSize?: string;
  className?: string;
}

export function RhythmLogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="h-grad" x1="0" y1="100" x2="100" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Hexagon Loop (Consistency) */}
      <path d="M50 15 L80 32 L80 68 L50 85 L20 68 L20 32 Z" 
            stroke="url(#h-grad)" strokeWidth="8" strokeLinejoin="round" fill="rgba(124,58,237,0.05)" />
            
      {/* Checkmark (Achievement) */}
      <path d="M 35 52 L 46 63 L 70 35" 
            stroke="url(#h-grad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)"/>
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
          Habitry
        </span>
      )}
    </div>
  );
}
