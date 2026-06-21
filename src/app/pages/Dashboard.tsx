import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { format, isToday, subDays } from "date-fns";
import {
  Plus,
  Flame,
  TrendingUp,
  Target,
  Calendar,
  CheckCircle2,
  Sparkles,
  BarChart3,
  Activity,
  ChevronRight,
  Mail,
  Check,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { HabitCard } from "../components/habits/HabitCard";
import { CreateEditHabitModal } from "../components/habits/CreateEditHabitModal";
import { TutorialModal } from "../components/common/TutorialModal";
import { ProgressRing } from "../components/common/StreakBadge";
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getIconComponent } from "../data/iconLibrary";
import { RhythmLogoMark } from "../components/common/RhythmLogo";
import { DashboardSkeleton } from "../components/common/Skeleton";

import type { Habit } from "../types";

const GREET = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-xl text-xs"
        style={{
          background: "rgba(15,15,30,0.95)",
          border: "1px solid var(--accent-glow)",
          color: "#fff",
          backdropFilter: "blur(8px)",
        }}
      >
        <div className="text-white/60">{label}</div>
        <div className="font-bold" style={{ color: "var(--accent)" }}>
          {payload[0].value}% done
        </div>
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  const {
    user,
    habits,
    habitsLoading,
    getHabitsForDate,
    isCompletedOnDate,
    toggleCompletion,
    getCompletionRateForRange,
    isFirstLogin,
    accentColor,
  } = useApp();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [showYesterday, setShowYesterday] = useState(false);

  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");
  const todayHabits = getHabitsForDate(today);
  const completedToday = todayHabits.filter((h) =>
    isCompletedOnDate(h, todayStr),
  );
  const completionRate =
    todayHabits.length > 0
      ? Math.round((completedToday.length / todayHabits.length) * 100)
      : 0;

  // Yesterday's habits for backfill
  const yesterday = subDays(today, 1);
  const yesterdayStr = format(yesterday, "yyyy-MM-dd");
  const yesterdayHabits = getHabitsForDate(yesterday);
  const completedYesterday = yesterdayHabits.filter((h) =>
    isCompletedOnDate(h, yesterdayStr),
  );

  const totalStreak = useMemo(
    () => habits.reduce((s, h) => s + (h.streak || 0), 0),
    [habits],
  );
  const longestStreak = useMemo(
    () =>
      habits.length > 0
        ? Math.max(...habits.map((h) => h.longestStreak || 0))
        : 0,
    [habits],
  );

  // Weekly bar chart
  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(today, 6 - i);
      const dateStr = format(date, "yyyy-MM-dd");
      const dayHabits = getHabitsForDate(date);
      const done = dayHabits.filter((h) =>
        isCompletedOnDate(h, dateStr),
      ).length;
      const rate =
        dayHabits.length > 0 ? Math.round((done / dayHabits.length) * 100) : 0;
      return {
        day: format(date, "EEE"),
        rate,
        isToday: isToday(date),
      };
    });
  }, [habits, getHabitsForDate, isCompletedOnDate]);

  // Safe: avoid crash when habits is empty
  const bestStreak =
    habits.length > 0
      ? habits.reduce(
          (best, h) => ((h.streak || 0) > (best.streak || 0) ? h : best),
          habits[0],
        )
      : null;

  const username = user?.name || "Friend";
  const nameLetters = useMemo(() => Array.from(username), [username]);

  const letterContainerVariants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.15,
      },
    },
  };

  const letterItemVariants: any = {
    initial: {
      opacity: 0,
      y: 6,
      filter: "drop-shadow(0 0 0px rgba(0,0,0,0))",
    },
    animate: {
      opacity: 1,
      y: 0,
      filter: [
        "drop-shadow(0 0 0px rgba(0,0,0,0))",
        "drop-shadow(0 0 20px var(--accent))",
        "drop-shadow(0 2px 8px var(--accent-glow))",
      ],
      transition: {
        y: { type: "spring", stiffness: 300, damping: 14 },
        filter: {
          duration: 1.4,
          times: [0, 0.4, 1],
          ease: "easeOut",
        },
        opacity: { duration: 0.4 },
      },
    },
  };

  if (habitsLoading && habits.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto" role="main" aria-label="Dashboard">
      {/* Tutorial Modal - shows on first login */}
      <TutorialModal isOpen={isFirstLogin} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-start justify-between"
      >
        <div>
          <p className="text-white/45 text-sm mb-1">
            {format(today, "EEEE, MMMM d")}
          </p>
          <h1
            className="flex flex-wrap items-baseline gap-x-3 gap-y-2 select-none"
            style={{ fontFamily: "Plus Jakarta Sans, sans-serif" }}
          >
            <span className="text-white/45 font-light text-2xl tracking-normal">
              {GREET()},
            </span>
            <motion.span
              className="inline-flex font-black cursor-default pr-1 text-4xl"
              variants={letterContainerVariants}
              initial="initial"
              animate="animate"
            >
              {nameLetters.map((char, idx) => (
                <motion.span
                  key={idx}
                  variants={letterItemVariants}
                  className="animated-cool-username inline-block"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </motion.span>
            <motion.span
              className="inline-block origin-bottom-right text-3xl"
              animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
              transition={{
                duration: 2.5,
                ease: "easeInOut",
                repeat: Infinity,
                repeatDelay: 1,
              }}
            >
              👋
            </motion.span>
          </h1>
          <p className="text-white text-sm mt-1">
            {completedToday.length === todayHabits.length &&
            todayHabits.length > 0
              ? "🎉 All done for today! You're crushing it."
              : todayHabits.length === 0
                ? "No habits scheduled for today. Add one!"
                : `${todayHabits.length - completedToday.length} habit${todayHabits.length - completedToday.length !== 1 ? "s" : ""} remaining today`}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setEditingHabit(null);
            setModalOpen(true);
          }}
          className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-transform btn-interactive"
          style={{ background: "var(--accent)" }}
        >
          <Plus size={16} />
          New Habit
        </motion.button>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Today's Progress",
            value: `${completionRate}%`,
            sub: `${completedToday.length}/${todayHabits.length} habits`,
            icon: Target,
            color: accentColor,
            ring: completionRate,
          },
          {
            label: "Total Streaks",
            value: `${totalStreak}`,
            sub: "across all habits",
            icon: Flame,
            color: "#ef4444",
            ring: null,
          },
          {
            label: "Longest Streak",
            value: `${longestStreak}`,
            sub: "personal best",
            icon: TrendingUp,
            color: "#f59e0b",
            ring: null,
          },
          {
            label: "Active Habits",
            value: habits.length.toString(),
            sub: "being tracked",
            icon: CheckCircle2,
            color: "#10b981",
            ring: null,
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
              e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
            }}
            className="p-5 rounded-2xl relative overflow-hidden card-interactive"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/45 text-xs mb-1">{stat.label}</p>
                <p className="text-white font-bold text-2xl">{stat.value}</p>
                <p className="text-white/35 text-xs mt-1">{stat.sub}</p>
              </div>
              {stat.ring !== null ? (
                <ProgressRing
                  progress={stat.ring}
                  size={52}
                  strokeWidth={4}
                  color={stat.color}
                >
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: stat.color }}
                  >
                    {stat.ring}%
                  </span>
                </ProgressRing>
              ) : (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${stat.color}20` }}
                >
                  <stat.icon size={18} style={{ color: stat.color }} />
                </div>
              )}
            </div>
            <div
              className="absolute bottom-0 left-0 right-0 h-0.5"
              style={{
                background: `linear-gradient(90deg, ${stat.color}60, transparent)`,
              }}
            />
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Habits */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">Today's Habits</h2>
            <div className="flex items-center gap-2">
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ width: 80, background: "rgba(255,255,255,0.08)" }}
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionRate}%` }}
                  className="h-full rounded-full"
                  style={{ background: "var(--accent)" }}
                />
              </div>
              <span className="text-xs text-white/45">{completionRate}%</span>
            </div>
          </div>

          {todayHabits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 rounded-2xl"
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px dashed rgba(255,255,255,0.18)",
              }}
            >
              <Sparkles size={32} className="text-violet-400/40 mx-auto mb-3" />
              <p className="text-white/45 mb-4">
                No habits scheduled for today
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="px-5 py-2 rounded-xl text-white text-sm"
                style={{
                  background: "var(--accent-bg)",
                  border: "1px solid var(--accent-glow)",
                }}
              >
                Create your first habit
              </button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {todayHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onEdit={(h) => {
                      setEditingHabit(h);
                      setModalOpen(true);
                    }}
                    onViewDetail={(h) => navigate(`/habit/${h.id}`)}
                    compact
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingHabit(null);
              setModalOpen(true);
            }}
            className="mt-4 w-full py-3 rounded-2xl text-white/45 hover:text-white/65 text-sm flex items-center justify-center gap-2 transition-colors md:hidden"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px dashed rgba(255,255,255,0.1)",
            }}
          >
            <Plus size={16} /> Add habit
          </motion.button>

          {/* Yesterday's Habits - Backfill Section */}
          {yesterdayHabits.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6"
            >
              <button
                onClick={() => setShowYesterday(!showYesterday)}
                className="flex items-center justify-between w-full mb-3 group"
              >
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-amber-400" />
                  <h2 className="text-white/60 font-semibold text-sm">
                    Yesterday's Habits
                  </h2>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: "rgba(245,158,11,0.15)",
                      color: "#fbbf24",
                    }}
                  >
                    {completedYesterday.length}/{yesterdayHabits.length}
                  </span>
                </div>
                <motion.div
                  animate={{ rotate: showYesterday ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-white/30 group-hover:text-white/50 transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 6L8 10L12 6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </motion.div>
              </button>

              <AnimatePresence>
                {showYesterday && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden space-y-2"
                  >
                    {yesterdayHabits.map((habit) => {
                      const isDone = isCompletedOnDate(habit, yesterdayStr);
                      const IconComp = getIconComponent(habit.icon);
                      return (
                        <motion.div
                          key={habit.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all hover:bg-white/5"
                          style={{
                            background: isDone
                              ? `${habit.color}08`
                              : "rgba(255,255,255,0.02)",
                            border: `1px solid ${isDone ? habit.color + "30" : "rgba(255,255,255,0.06)"}`,
                          }}
                          onClick={() =>
                            toggleCompletion(habit.id, yesterdayStr)
                          }
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: `${habit.color}15` }}
                          >
                            {IconComp && (
                              <IconComp
                                size={14}
                                style={{ color: habit.color }}
                              />
                            )}
                          </div>
                          <span
                            className={`text-sm flex-1 truncate ${isDone ? "line-through text-white/35" : "text-white/70"}`}
                          >
                            {habit.name}
                          </span>
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center transition-all flex-shrink-0"
                            style={{
                              background: isDone
                                ? habit.color
                                : "rgba(255,255,255,0.05)",
                              border: `2px solid ${isDone ? habit.color : "rgba(255,255,255,0.15)"}`,
                            }}
                          >
                            {isDone && (
                              <Check
                                size={12}
                                className="text-white"
                                strokeWidth={3}
                              />
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                    <p className="text-white/25 text-xs text-center pt-1">
                      Tap a habit to mark it as completed for{" "}
                      {format(yesterday, "EEEE, MMM d")}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Side Panel */}
        <div className="space-y-5">
          {/* Weekly Progress Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="p-5 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <h3 className="text-white font-semibold text-sm mb-4">
              Weekly Progress
            </h3>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={weeklyData} barSize={20} role="img" aria-label="Weekly completion rate bar chart">
                <XAxis
                  dataKey="day"
                  tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                />
                <Bar
                  dataKey="rate"
                  radius={[4, 4, 0, 0]}
                  fill="url(#barGrad)"
                />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" />
                    <stop offset="100%" stopColor="var(--accent-glow)" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Best Streak Habit */}
          {bestStreak && bestStreak.streak > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="p-5 rounded-2xl cursor-pointer"
              style={{
                background: `${bestStreak.color}12`,
                border: `1px solid ${bestStreak.color}45`,
              }}
              onClick={() => navigate(`/habit/${bestStreak.id}`)}
            >
              <p className="text-white/45 text-xs mb-3 flex items-center gap-1.5">
                <Flame size={12} className="text-orange-400" /> Best streak
              </p>
              <div className="flex items-center gap-3">
                {(() => {
                  const IC = getIconComponent(bestStreak.icon);
                  return IC ? (
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `${bestStreak.color}25` }}
                    >
                      <IC size={20} style={{ color: bestStreak.color }} />
                    </div>
                  ) : null;
                })()}
                <div>
                  <p className="text-white font-semibold text-sm">
                    {bestStreak.name}
                  </p>
                  <p className="text-white/45 text-xs mt-0.5">
                    {bestStreak.streak} day streak 🔥
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Nav */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="p-5 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            <h3 className="text-white font-semibold text-sm mb-3">
              Quick Access
            </h3>
            <div className="space-y-2">
              {[
                {
                  label: "View Calendar",
                  icon: Calendar,
                  to: "/calendar",
                  color: "#06b6d4",
                },
                {
                  label: "See Analytics",
                  icon: BarChart3,
                  to: "/analytics",
                  color: "#10b981",
                },
              ].map((item) => (
                <button
                  key={item.to}
                  onClick={() => navigate(item.to)}
                  className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-white/60 hover:text-white transition-colors"
                  style={{ background: "transparent" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background =
                      "rgba(255,255,255,0.04)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <item.icon size={16} style={{ color: item.color }} />
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <CreateEditHabitModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        editingHabit={editingHabit}
      />

      {/* Beautiful Footer */}
      <footer className="mt-16 pt-10 border-t border-white/5" role="contentinfo">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand block */}
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center z-10 relative"
                style={{
                  background: "var(--accent-bg)",
                  border: "1px solid var(--accent-glow)",
                  boxShadow: "0 0 12px var(--accent-glow)",
                }}
              >
                <RhythmLogoMark size={20} />
              </div>
              <div
                className="absolute inset-0 rounded-xl animate-ping opacity-20"
                style={{
                  background: "var(--accent-bg)",
                  animationDuration: "2.5s",
                }}
              />
            </div>

            <div className="text-left">
              <p
                className="text-sm font-bold tracking-widest uppercase"
                style={{ color: "var(--accent)", letterSpacing: "0.12em" }}
              >
                Habitry
              </p>
              <p className="text-xs mt-0.5 text-white/45">
                Build the habits that build you
              </p>
            </div>
          </div>

          {/* Links */}
          <div className="flex gap-6 text-sm text-white/45">
            <a href="#" className="hover:text-white transition-colors">
              Support
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-white transition-colors">
              Terms
            </a>
          </div>

          <div className="text-xs text-white/30">
            © 2026 Habitry. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
