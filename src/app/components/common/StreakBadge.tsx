import { motion } from 'motion/react';
import { Flame } from 'lucide-react';

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function StreakBadge({ streak, size = 'md', showLabel = true }: StreakBadgeProps) {
  const sizeMap = {
    sm: { icon: 14, text: 'text-xs', padding: 'px-2 py-1', gap: 'gap-1' },
    md: { icon: 16, text: 'text-sm', padding: 'px-3 py-1.5', gap: 'gap-1.5' },
    lg: { icon: 20, text: 'text-base', padding: 'px-4 py-2', gap: 'gap-2' },
  };

  const s = sizeMap[size];

  const getColor = (streak: number) => {
    if (streak >= 30) return { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', flame: '#f59e0b', text: '#fbbf24' };
    if (streak >= 14) return { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', flame: '#ef4444', text: '#f87171' };
    if (streak >= 7) return { bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.4)', flame: '#f97316', text: '#fb923c' };
    return { bg: 'rgba(124,58,237,0.15)', border: 'rgba(124,58,237,0.4)', flame: '#7c3aed', text: '#a78bfa' };
  };

  const colors = getColor(streak);

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center rounded-full ${s.padding} ${s.gap}`}
      style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
    >
      <motion.div
        animate={{ scale: streak > 0 ? [1, 1.2, 1] : 1 }}
        transition={{ repeat: streak > 7 ? Infinity : 0, duration: 1.5, repeatDelay: 1 }}
      >
        <Flame size={s.icon} style={{ color: colors.flame }} />
      </motion.div>
      <span className={`${s.text} font-bold`} style={{ color: colors.text }}>
        {streak}
      </span>
      {showLabel && (
        <span className={`${s.text} opacity-70`} style={{ color: colors.text }}>
          day streak
        </span>
      )}
    </motion.div>
  );
}

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  children?: React.ReactNode;
}

export function ProgressRing({ progress, size = 80, strokeWidth = 6, color = '#7c3aed', children }: ProgressRingProps) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
