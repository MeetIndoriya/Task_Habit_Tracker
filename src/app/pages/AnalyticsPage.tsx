import { useMemo } from 'react';
import { motion } from 'motion/react';
import { format, subDays, subWeeks, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  CartesianGrid, Legend,
} from 'recharts';
import { TrendingUp, Award, Flame, Target, Zap, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getIconComponent } from '../data/iconLibrary';
import { AnalyticsPageSkeleton } from '../components/common/Skeleton';

const TOOLTIP_STYLE = {
  background: '#1a1a3e',
  border: '1px solid var(--accent-glow)',
  borderRadius: 12,
  color: '#e2e8f0',
  fontSize: 12,
};

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl p-5 ${className}`}
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  const { habits, habitsLoading, getHabitsForDate, isCompletedOnDate, getCompletionRateForRange, accentColor } = useApp();

  // Weekly bar chart (last 8 weeks)
  const weeklyData = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const weekStart = startOfWeek(subWeeks(new Date(), 7 - i));
      const weekEnd = endOfWeek(weekStart);
      const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
      let total = 0, done = 0;
      days.forEach(d => {
        const dateStr = format(d, 'yyyy-MM-dd');
        const dayH = getHabitsForDate(d);
        total += dayH.length;
        done += dayH.filter(h => isCompletedOnDate(h, dateStr)).length;
      });
      const rate = total > 0 ? Math.round((done / total) * 100) : 0;
      return { week: `W${i + 1}`, rate, done, total };
    });
  }, [habits]);

  // Daily trend (last 30 days)
  const dailyTrend = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayHabits = getHabitsForDate(date);
      const done = dayHabits.filter(h => isCompletedOnDate(h, dateStr)).length;
      const rate = dayHabits.length > 0 ? Math.round((done / dayHabits.length) * 100) : 0;
      return { date: format(date, 'MMM d'), rate };
    });
  }, [habits]);

  // Habit completion pie
  const pieData = useMemo(() => {
    return habits.map(h => ({
      name: h.name,
      value: getCompletionRateForRange(h, 30),
      color: h.color,
    }));
  }, [habits]);

  // Per-habit bars (30-day rate)
  const habitBars = useMemo(() => {
    return habits.map(h => ({
      name: h.name.length > 14 ? h.name.slice(0, 14) + '…' : h.name,
      fullName: h.name,
      rate: getCompletionRateForRange(h, 30),
      color: h.color,
      streak: h.streak,
    }));
  }, [habits]);

  // Overall stats
  const overallRate = useMemo(() => {
    const rates = habits.map(h => getCompletionRateForRange(h, 30));
    return rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : 0;
  }, [habits]);

  const topHabit = habits.length > 0 ? habits.reduce((best, h) => getCompletionRateForRange(h, 30) > getCompletionRateForRange(best, 30) ? h : best, habits[0]) : null;
  const topStreakHabit = habits.length > 0 ? habits.reduce((best, h) => (h.streak || 0) > (best.streak || 0) ? h : best, habits[0]) : null;
  const longestStreakVal = habits.length > 0 ? Math.max(...habits.map(h => h.longestStreak || 0)) : 0;
  const totalStreakVal = habits.reduce((s, h) => s + (h.streak || 0), 0);

  if (habitsLoading && habits.length === 0) {
    return <AnalyticsPageSkeleton />;
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto" role="main" aria-label="Analytics">
      <div className="mb-8">
        <h1 className="text-white font-bold" style={{ fontSize: '1.75rem', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Insights into your habit performance</p>
      </div>

      {habits.length === 0 ? (
        <Card className="text-center py-16">
          <Sparkles size={32} className="text-violet-400/40 mx-auto mb-3" />
          <p className="text-white/60 text-sm font-medium">No habit data to analyze yet</p>
          <p className="text-white/35 text-xs mt-1">Create and check off habits to unlock weekly trends and streak leaderboards.</p>
        </Card>
      ) : (
        <>

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: '30-Day Avg Rate', value: `${overallRate}%`, icon: Target, color: accentColor },
          { label: 'Total Habits', value: habits.length, icon: Zap, color: '#06b6d4' },
          { label: 'Best Streak', value: `${longestStreakVal}`, icon: Award, color: '#f59e0b' },
          { label: 'Combined Streaks', value: `${totalStreakVal}`, icon: Flame, color: '#ef4444' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/50 text-xs mb-1">{s.label}</p>
                  <p className="text-white font-bold text-2xl">{s.value}</p>
                </div>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}20` }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly Completion Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <h3 className="text-white font-semibold text-sm mb-4">Weekly Completion Rate</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weeklyData} barSize={24} role="img" aria-label="Weekly completion rate showing percentage per week">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} formatter={(v: any) => [`${v}%`, 'Rate']} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="rate" radius={[4, 4, 0, 0]} fill="url(#weekBarGrad)" />
                <defs>
                  <linearGradient id="weekBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" />
                    <stop offset="100%" stopColor="var(--accent-glow)" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Daily Trend Line */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <Card>
            <h3 className="text-white font-semibold text-sm mb-4">30-Day Daily Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={dailyTrend} role="img" aria-label="30-day daily completion trend line chart">
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} axisLine={false} tickLine={false} interval={5} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} formatter={(v: any) => [`${v}%`, 'Completion']} />
                <Area type="monotone" dataKey="rate" stroke="var(--accent)" fill="url(#areaGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Per-Habit Completion Bars */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <h3 className="text-white font-semibold text-sm mb-5">30-Day Rate per Habit</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={habitBars} layout="vertical" barSize={14} role="img" aria-label="Completion rate per habit over last 30 days">
                  <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={({ active, payload }) => {
                    if (active && payload && payload[0]) {
                      return (
                        <div style={{ background: '#1a1a3e', border: '1px solid rgba(124,58,237,0.3)', borderRadius: 8, padding: '8px 12px' }}>
                          <p style={{ color: '#e2e8f0', fontSize: 12, fontWeight: 500 }}>{payload[0].payload.fullName}</p>
                          <p style={{ color: payload[0].fill, fontSize: 12 }}>{payload[0].value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }} />
                  <Bar dataKey="rate" radius={[0, 4, 4, 0] as any} background={{ fill: 'rgba(255,255,255,0.05)', radius: [0, 4, 4, 0] as any }}>
                    {habitBars.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </motion.div>
        </div>

        {/* Pie Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <Card className="h-full">
            <h3 className="text-white font-semibold text-sm mb-4">Habit Distribution</h3>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} itemStyle={{ color: '#fff' }} formatter={(v: any) => [`${v}%`, 'Rate']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {habits.slice(0, 4).map(h => (
                <div key={h.id} className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: h.color }} />
                  <span className="text-white/55 truncate flex-1">{h.name}</span>
                  <span style={{ color: h.color }}>{getCompletionRateForRange(h, 30)}%</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Streaks Leaderboard */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
          <h3 className="text-white font-semibold text-sm mb-5 flex items-center gap-2">
            <Flame size={16} className="text-orange-400" /> Habit Streaks
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...habits].sort((a, b) => b.streak - a.streak).map((h, i) => {
              const IC = getIconComponent(h.icon);
              return (
                <div key={h.id} className="p-4 rounded-xl" style={{ background: `${h.color}10`, border: `1px solid ${h.color}20` }}>
                  <div className="flex items-center gap-2 mb-3">
                    {i === 0 && <span className="text-sm">🥇</span>}
                    {i === 1 && <span className="text-sm">🥈</span>}
                    {i === 2 && <span className="text-sm">🥉</span>}
                    {IC && <IC size={14} style={{ color: h.color }} />}
                    <span className="text-white text-xs font-medium truncate">{h.name}</span>
                  </div>
                  <div className="flex items-end gap-1">
                    <span className="text-2xl font-bold" style={{ color: h.color }}>{h.streak}</span>
                    <span className="text-white/50 text-xs mb-1">day streak</span>
                  </div>
                  <div className="text-xs text-white/30 mt-1">Best: {h.longestStreak}d</div>
                </div>
              );
            })}
          </div>
        </Card>
      </motion.div>
        </>
      )}
    </div>
  );
}
