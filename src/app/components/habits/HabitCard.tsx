import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { Check, MoreHorizontal, Edit2, Trash2, TrendingUp, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StreakBadge } from '../common/StreakBadge';
import { getIconComponent, CATEGORY_MAP } from '../../data/iconLibrary';
import { toast } from 'sonner';
import type { Habit } from '../../types';

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onViewDetail: (habit: Habit) => void;
  compact?: boolean;
}

export function HabitCard({ habit, onEdit, onViewDetail, compact = false }: HabitCardProps) {
  const { toggleCompletion, isCompletedOnDate, getCompletionRateForRange, deleteHabit } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);

  const today = format(new Date(), 'yyyy-MM-dd');
  const isCompleted = isCompletedOnDate(habit, today);
  const rate7 = getCompletionRateForRange(habit, 7);
  const IconComp = getIconComponent(habit.icon);

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isCompleted) {
      setJustCompleted(true);
      setTimeout(() => setJustCompleted(false), 600);
    }
    try {
      await toggleCompletion(habit.id);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update habit completion. Please try again.');
    }
  };

  const handleDelete = async () => {
    setMenuOpen(false);
    try {
      await deleteHabit(habit.id);
      toast.success(`"${habit.name}" deleted.`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete habit. Please try again.');
    }
  };

  const scheduleLabel = () => {
    if (habit.schedule.type === 'daily') return 'Every day';
    if (habit.schedule.type === 'weekly') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return habit.schedule.days?.map(d => days[d]).join(', ') || 'Weekly';
    }
    return 'Daily';
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      onMouseMove={(e) => {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
        e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
      }}
      className="relative rounded-2xl cursor-pointer group card-interactive glass-card"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${isCompleted ? habit.color + '40' : 'rgba(255,255,255,0.07)'}`,
        ['--habit-accent-color' as any]: habit.color,
      }}
      onClick={() => onViewDetail(habit)}
    >
      {/* Gradient top border */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, ${habit.color}, transparent)` }}
      />

      {/* Completion shimmer */}
      <AnimatePresence>
        {justCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{ background: `radial-gradient(circle at center, ${habit.color}20, transparent 70%)` }}
          />
        )}
      </AnimatePresence>

      <div className={compact ? 'p-4' : 'p-5'}>
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className="flex-shrink-0 rounded-xl flex items-center justify-center icon-shine"
            style={{
              width: compact ? 40 : 48,
              height: compact ? 40 : 48,
              background: `${habit.color}20`,
              border: `1px solid ${habit.color}40`,
            }}
          >
            {IconComp && <IconComp size={compact ? 18 : 22} style={{ color: habit.color }} />}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold truncate" style={{ fontSize: compact ? '0.875rem' : '1rem' }}>
                {habit.name}
              </h3>
              <div className="flex items-center gap-2 ml-2">
                {/* 3-dot menu */}
                <div className="relative">
                  <button
                    onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-white/10"
                  >
                    <MoreHorizontal size={16} className="text-white/50" />
                  </button>
                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: -5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-8 z-50 rounded-xl overflow-hidden shadow-2xl min-w-[160px]"
                        style={{ 
                          background: 'rgba(26, 26, 62, 0.95)',
                          border: '1px solid rgba(255,255,255,0.15)',
                          backdropFilter: 'blur(10px)'
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <motion.button
                          whileHover={{ backgroundColor: 'rgba(124, 58, 237, 0.1)' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => { onEdit(habit); setMenuOpen(false); }}
                          className="flex items-center gap-3 w-full px-4 py-3 text-white/80 text-sm transition-all duration-200 select-none"
                          title="Edit habit"
                        >
                          <Edit2 size={16} style={{ color: habit.color }} /> Edit
                        </motion.button>
                        <div className="h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
                        <motion.button
                          whileHover={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleDelete}
                          className="flex items-center gap-3 w-full px-4 py-3 text-red-400 text-sm transition-all duration-200 select-none"
                          title="Delete habit"
                        >
                          <Trash2 size={16} /> Delete
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Complete toggle */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleToggle}
                  className="rounded-full flex items-center justify-center transition-all"
                  style={{
                    width: 32,
                    height: 32,
                    background: isCompleted ? habit.color : 'rgba(255,255,255,0.06)',
                    border: `2px solid ${isCompleted ? habit.color : 'rgba(255,255,255,0.15)'}`,
                  }}
                >
                  <AnimatePresence mode="wait">
                    {isCompleted ? (
                      <motion.div
                        key="check"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Check size={14} className="text-white" strokeWidth={3} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="empty"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="w-2 h-2 rounded-full"
                        style={{ background: 'rgba(255,255,255,0.3)' }}
                      />
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
            </div>

            {!compact && habit.description && (
              <p className="text-white/50 text-xs mt-1 truncate">{habit.description}</p>
            )}

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Flame size={12} style={{ color: '#f97316' }} />
                  <span className="text-xs font-semibold" style={{ color: '#fb923c' }}>{habit.streak}d</span>
                </div>
                {/* Category Icon */}
                {(() => {
                  const cat = CATEGORY_MAP.find(c => c.name === habit.category);
                  if (!cat) return null;
                  const CatIcon = cat.icon;
                  return (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full" style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}30` }}>
                      <CatIcon size={10} style={{ color: cat.color }} />
                      <span className="text-[10px] font-medium" style={{ color: cat.color }}>{cat.name}</span>
                    </div>
                  );
                })()}
                <div className="flex items-center gap-1.5">
                  <TrendingUp size={12} className="text-white/50" />
                  <span className="text-xs text-white/50">{rate7}%</span>
                </div>
              </div>
              <span className="text-[10px] text-white/40">{scheduleLabel()}</span>
            </div>

            {/* Progress bar */}
            <div className="mt-3 rounded-full overflow-hidden" style={{ height: 3, background: 'rgba(255,255,255,0.06)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rate7}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg, ${habit.color}80, ${habit.color})` }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
