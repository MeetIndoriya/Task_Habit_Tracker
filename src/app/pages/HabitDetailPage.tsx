import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { format, subDays, subMonths } from 'date-fns';
import {
  ArrowLeft, Edit2, Trash2, Flame, TrendingUp, Award, Calendar,
  CheckCircle2, Target, BarChart3
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HeatmapGrid } from '../components/common/HeatmapGrid';
import { StreakBadge } from '../components/common/StreakBadge';
import { CreateEditHabitModal } from '../components/habits/CreateEditHabitModal';
import { getIconComponent } from '../data/iconLibrary';
import { HabitDetailSkeleton, Skeleton } from '../components/common/Skeleton';
import { LazySection } from '../components/common/LazySection';
import { toast } from 'sonner';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  BarChart, Bar, ResponsiveContainer, CartesianGrid,
} from 'recharts';

const TOOLTIP_STYLE = {
  background: '#1a1a3e',
  border: '1px solid rgba(124,58,237,0.3)',
  borderRadius: 12,
  color: '#e2e8f0',
  fontSize: 12,
};

export default function HabitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { habits, habitsLoading, deleteHabit, isCompletedOnDate, getCompletionRateForRange, getHabitsForDate } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const habit = habits.find(h => h.id === id);

  // Monthly bar data (last 6 months) — declared before early returns (Rules of Hooks)
  const monthlyData = useMemo(() => {
    if (!habit) return [];
    return Array.from({ length: 6 }, (_, i) => {
      const targetMonth = subMonths(new Date(), 5 - i);
      let total = 0, done = 0;
      for (let d = 0; d < 31; d++) {
        const date = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), d + 1);
        if (date.getMonth() !== targetMonth.getMonth()) break;
        let scheduled = false;
        if (habit.schedule.type === 'daily') scheduled = true;
        else if (habit.schedule.type === 'weekly') scheduled = habit.schedule.days?.includes(date.getDay()) ?? false;
        if (scheduled) {
          total++;
          if (isCompletedOnDate(habit, format(date, 'yyyy-MM-dd'))) done++;
        }
      }
      return { month: format(targetMonth, 'MMM'), rate: total > 0 ? Math.round((done / total) * 100) : 0, done, total };
    });
  }, [habit, isCompletedOnDate]);

  // Daily trend (last 30 days)
  const dailyTrend = useMemo(() => {
    if (!habit) return [];
    let streak = 0;
    return Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const completed = isCompletedOnDate(habit, dateStr);
      if (completed) streak++;
      else streak = 0;
      return {
        date: format(date, 'MMM d'),
        done: completed ? 1 : 0,
        streak,
      };
    });
  }, [habit, isCompletedOnDate]);

  if (habitsLoading && habits.length === 0) {
    return <HabitDetailSkeleton />;
  }

  if (!habit) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white/40 gap-4">
        <p>Habit not found</p>
        <button onClick={() => navigate('/habits')} className="text-violet-400 hover:underline">Back to habits</button>
      </div>
    );
  }

  const IC = getIconComponent(habit.icon);
  const rate7 = getCompletionRateForRange(habit, 7);
  const rate30 = getCompletionRateForRange(habit, 30);

  const handleDelete = async () => {
    try {
      await deleteHabit(habit.id);
      toast.success(`"${habit.name}" deleted.`);
      navigate('/habits');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete habit.');
    }
  };

  const scheduleText = () => {
    if (habit.schedule.type === 'daily') return 'Every day';
    if (habit.schedule.type === 'weekly') {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return habit.schedule.days?.map(d => days[d]).join(', ') || 'Weekly';
    }
    return 'Custom dates';
  };

  // Recent completions
  const recentDays = Array.from({ length: 14 }, (_, i) => {
    const date = subDays(new Date(), 13 - i);
    return {
      date,
      dateStr: format(date, 'yyyy-MM-dd'),
      day: format(date, 'EEE'),
      num: format(date, 'd'),
      completed: isCompletedOnDate(habit, format(date, 'yyyy-MM-dd')),
    };
  });

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Back + Actions */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/50 hover:text-white/70 transition-colors text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-white/60 text-sm hover:bg-white/10 transition-all"
            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <Edit2 size={14} /> Edit
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-400 text-sm hover:bg-red-500/10 transition-all"
            style={{ border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden mb-6 p-6 md:p-8"
        style={{
          background: `linear-gradient(135deg, ${habit.color}20, ${habit.color}05)`,
          border: `1px solid ${habit.color}30`,
        }}
      >
        <div className="absolute top-0 right-0 bottom-0 w-1/2 opacity-10"
          style={{ background: `radial-gradient(circle at top right, ${habit.color}, transparent 70%)` }} />

        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${habit.color}25`, border: `2px solid ${habit.color}40` }}>
            {IC && <IC size={36} style={{ color: habit.color }} />}
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-white font-bold text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {habit.name}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: `${habit.color}20`, color: habit.color }}>
                {habit.category}
              </span>
            </div>
            <p className="text-white/55 text-sm mb-4">{habit.description || 'No description'}</p>
            <div className="flex flex-wrap items-center gap-4">
              <StreakBadge streak={habit.streak} />
              <div className="flex items-center gap-1.5 text-sm text-white/55">
                <Calendar size={14} />
                <span>{scheduleText()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-white/55">
                <Award size={14} />
                <span>Best: {habit.longestStreak}d</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            {[
              { label: '7d', rate: rate7 },
              { label: '30d', rate: rate30 },
            ].map(r => (
              <div key={r.label} className="text-center">
                <div className="relative w-14 h-14">
                  <svg width={56} height={56} style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx={28} cy={28} r={22} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} />
                    <motion.circle
                      cx={28} cy={28} r={22} fill="none"
                      stroke={habit.color}
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray={138.2}
                      initial={{ strokeDashoffset: 138.2 }}
                      animate={{ strokeDashoffset: 138.2 - (r.rate / 100) * 138.2 }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{r.rate}%</span>
                  </div>
                </div>
                <p className="text-white/40 text-[10px] mt-1">{r.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Last 14 days */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl p-5 mb-6"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <h3 className="text-white font-semibold text-sm mb-4">Last 14 Days</h3>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {recentDays.map(d => (
            <div key={d.dateStr} className="flex flex-col items-center flex-shrink-0">
              <span className="text-[10px] text-white/30 mb-1">{d.day}</span>
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{
                  background: d.completed ? `${habit.color}30` : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${d.completed ? habit.color + '60' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                {d.completed
                  ? <CheckCircle2 size={14} style={{ color: habit.color }} />
                  : <span className="text-[10px] text-white/30">{d.num}</span>
                }
              </div>
              <span className="text-[10px] text-white/30 mt-1">{d.num}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Year Heatmap — lazy-loaded since it's below the fold */}
      <LazySection
        minHeight={160}
        fallback={
          <div className="rounded-2xl p-5 mb-6" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Skeleton className="w-28 h-4 rounded-lg mb-4" />
            <Skeleton className="w-full h-[100px] rounded-xl" />
          </div>
        }
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl p-5 mb-6 overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <h3 className="text-white font-semibold text-sm mb-4">Year Overview</h3>
          <HeatmapGrid habit={habit} weeks={52} />
        </motion.div>
      </LazySection>

      {/* Charts Row — lazy-loaded since they're below the fold */}
      <LazySection
        minHeight={240}
        fallback={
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
        }
      >
        <div className="grid md:grid-cols-2 gap-6">
          {/* Monthly Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl p-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <BarChart3 size={15} className="text-white/40" /> Monthly Completion
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} formatter={(v: any) => [`${v}%`, 'Rate']} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="rate" radius={[4, 4, 0, 0]} fill={habit.color} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Streak trend */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="rounded-2xl p-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
              <TrendingUp size={15} className="text-white/40" /> Streak Progression (30d)
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={dailyTrend}>
                <defs>
                  <linearGradient id={`grad-${habit.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={habit.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={habit.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} formatter={(v: any) => [`${v}d`, 'Streak']} />
                <Area type="monotone" dataKey="streak" stroke={habit.color} fill={`url(#grad-${habit.id})`} strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </LazySection>

      <CreateEditHabitModal isOpen={editOpen} onClose={() => setEditOpen(false)} editingHabit={habit} />
    </div>
  );
}
