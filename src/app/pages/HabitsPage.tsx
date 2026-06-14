import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import { format } from 'date-fns';
import { Plus, Search, Grid3X3, List, Filter, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HabitCard } from '../components/habits/HabitCard';
import { CreateEditHabitModal } from '../components/habits/CreateEditHabitModal';
import { getIconComponent } from '../data/iconLibrary';
import { HabitsPageSkeleton } from '../components/common/Skeleton';
import type { Habit } from '../types';

const CATEGORIES = ['All', 'Health', 'Mind', 'Work','Wealth','Social'];

export default function HabitsPage() {
  const { habits, habitsLoading, isCompletedOnDate, getCompletionRateForRange } = useApp();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState('All');
  const [filterCompleted, setFilterCompleted] = useState<'all' | 'completed' | 'pending'>('all');

  const today = format(new Date(), 'yyyy-MM-dd');

  const filtered = useMemo(() => {
    return habits.filter(h => {
      const matchSearch = h.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = activeCategory === 'All' || h.category === activeCategory;
      const isCompleted = isCompletedOnDate(h, today);
      const matchFilter = filterCompleted === 'all' ||
        (filterCompleted === 'completed' && isCompleted) ||
        (filterCompleted === 'pending' && !isCompleted);
      return matchSearch && matchCat && matchFilter;
    });
  }, [habits, search, activeCategory, filterCompleted, today]);

  const completedCount = habits.filter(h => isCompletedOnDate(h, today)).length;

  if (habitsLoading && habits.length === 0) {
    return <HabitsPageSkeleton />;
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto overflow-x-hidden">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-white font-bold" style={{ fontSize: '1.75rem', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>My Habits</h1>
          <p className="text-white/50 text-sm mt-1">
            {completedCount} of {habits.length} completed today
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { setEditingHabit(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New Habit</span>
        </motion.button>
      </div>

      {/* Controls */}
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            placeholder="Search habits..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-white text-sm placeholder:text-white/25 outline-none"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', 'completed', 'pending'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterCompleted(f)}
              className="px-3 py-2 rounded-xl text-xs capitalize transition-all"
              style={{
                background: filterCompleted === f ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${filterCompleted === f ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.08)'}`,
                color: filterCompleted === f ? '#a78bfa' : 'rgba(255,255,255,0.4)',
              }}
            >
              {f}
            </button>
          ))}
          <div className="ml-auto flex rounded-xl overflow-hidden flex-shrink-0" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              onClick={() => setViewMode('grid')}
              className="p-2.5 transition-colors"
              style={{ background: viewMode === 'grid' ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)', color: viewMode === 'grid' ? '#a78bfa' : 'rgba(255,255,255,0.4)' }}
            >
              <Grid3X3 size={15} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className="p-2.5 transition-colors"
              style={{ background: viewMode === 'list' ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)', color: viewMode === 'list' ? '#a78bfa' : 'rgba(255,255,255,0.4)' }}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-4 py-1.5 rounded-full text-xs whitespace-nowrap transition-all"
            style={{
              background: activeCategory === cat ? '#7c3aed' : 'rgba(255,255,255,0.05)',
              color: activeCategory === cat ? 'white' : 'rgba(255,255,255,0.4)',
              border: `1px solid ${activeCategory === cat ? '#7c3aed' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid/List */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}
        >
          <Sparkles size={36} className="text-violet-400/30 mx-auto mb-3" />
          <p className="text-white/50 mb-1">No habits found</p>
          <p className="text-white/30 text-sm">Try adjusting your filters or create a new habit</p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-5 px-6 py-2.5 rounded-xl text-white text-sm"
            style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.3)' }}
          >
            Create Habit
          </button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'space-y-3'
          }>
            {filtered.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onEdit={h => { setEditingHabit(h); setModalOpen(true); }}
                onViewDetail={h => navigate(`/habit/${h.id}`)}
                compact={viewMode === 'list'}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Stats Summary */}
      {habits.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {habits.slice(0, 4).map(h => {
            const rate = getCompletionRateForRange(h, 30);
            const IC = getIconComponent(h.icon);
            return (
              <div
                key={h.id}
                onClick={() => navigate(`/habit/${h.id}`)}
                className="p-4 rounded-2xl cursor-pointer hover:scale-[1.02] transition-transform"
                style={{ background: `${h.color}10`, border: `1px solid ${h.color}20` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  {IC && <IC size={14} style={{ color: h.color }} />}
                  <span className="text-white text-xs font-medium truncate">{h.name}</span>
                </div>
                <div className="text-white/50 text-xs mb-1.5">30-day rate</div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${rate}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: h.color }}
                  />
                </div>
                <div className="mt-1 text-right text-xs font-semibold" style={{ color: h.color }}>{rate}%</div>
              </div>
            );
          })}
        </motion.div>
      )}

      <CreateEditHabitModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingHabit(null); }}
        editingHabit={editingHabit}
      />
    </div>
  );
}
