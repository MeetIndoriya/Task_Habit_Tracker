import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  startOfWeek, endOfWeek, isSameMonth, isToday, isSameDay,
  addMonths, subMonths, parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Check, Circle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getIconComponent } from '../data/iconLibrary';
import { toast } from 'sonner';
import { CalendarPageSkeleton } from '../components/common/Skeleton';

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const { habits, habitsLoading, getHabitsForDate, isCompletedOnDate, toggleCompletion } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getDayStats = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayHabits = getHabitsForDate(date);
    const done = dayHabits.filter(h => isCompletedOnDate(h, dateStr)).length;
    return { total: dayHabits.length, done };
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedHabits = getHabitsForDate(selectedDate);

  if (habitsLoading && habits.length === 0) {
    return <CalendarPageSkeleton />;
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-white font-bold" style={{ fontSize: '1.75rem', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Calendar</h1>
        <p className="text-white/50 text-sm mt-1">Track your progress over time</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {/* Month Nav */}
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <button
                onClick={() => setCurrentMonth(m => subMonths(m, 1))}
                className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <h2 className="text-white font-semibold text-lg">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <button
                onClick={() => setCurrentMonth(m => addMonths(m, 1))}
                className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 px-4 pt-4 pb-2">
              {DAY_HEADERS.map(d => (
                <div key={d} className="text-center text-xs text-white/30 pb-2">{d}</div>
              ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 px-4 pb-4 gap-1">
              {calendarDays.map((day, i) => {
                const inMonth = isSameMonth(day, currentMonth);
                const isSelected = isSameDay(day, selectedDate);
                const isCurrentDay = isToday(day);
                const { total, done } = getDayStats(day);
                const allDone = total > 0 && done === total;
                const someDone = total > 0 && done > 0 && done < total;
                const future = day > new Date();

                return (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedDate(day)}
                    className="relative flex flex-col items-center justify-center rounded-xl transition-all py-2"
                    style={{
                      minHeight: 52,
                      background: isSelected
                        ? 'rgba(124,58,237,0.25)'
                        : isCurrentDay
                        ? 'rgba(124,58,237,0.1)'
                        : 'transparent',
                      border: isSelected
                        ? '1px solid rgba(124,58,237,0.6)'
                        : isCurrentDay
                        ? '1px solid rgba(124,58,237,0.3)'
                        : '1px solid transparent',
                      opacity: inMonth ? 1 : 0.3,
                    }}
                  >
                    <span className="text-sm" style={{ color: isSelected ? '#c4b5fd' : isCurrentDay ? '#a78bfa' : 'rgba(255,255,255,0.7)' }}>
                      {format(day, 'd')}
                    </span>

                    {/* Completion dots */}
                    {total > 0 && !future && (
                      <div className="flex gap-0.5 mt-1">
                        {allDone ? (
                          <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        ) : someDone ? (
                          <>
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
                          </>
                        ) : (
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
                        )}
                      </div>
                    )}

                    {total > 0 && !future && (
                      <div className="absolute top-1.5 right-1.5 text-[10px] font-medium leading-none"
                        style={{ color: allDone ? '#34d399' : 'rgba(255,255,255,0.75)' }}>
                        {done}/{total}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="px-6 pb-4 flex items-center gap-4 text-xs text-white/50">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-400" /> All done</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-violet-400" /> Some done</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} /> Not done</div>
            </div>
          </motion.div>
        </div>

        {/* Selected Day Detail */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-violet-400 text-xs font-medium">{format(selectedDate, 'EEEE')}</p>
              <h3 className="text-white font-semibold">{format(selectedDate, 'MMMM d, yyyy')}</h3>
              {selectedHabits.length > 0 && (
                <div className="mt-2">
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.round((selectedHabits.filter(h => isCompletedOnDate(h, selectedDateStr)).length / selectedHabits.length) * 100)}%` }}
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #7c3aed, #06b6d4)' }}
                    />
                  </div>
                  <p className="text-white/45 text-xs mt-1">
                    {selectedHabits.filter(h => isCompletedOnDate(h, selectedDateStr)).length}/{selectedHabits.length} completed
                  </p>
                </div>
              )}
            </div>

            <div className="p-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedDateStr}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {selectedHabits.length === 0 ? (
                    <p className="text-white/30 text-sm text-center py-8">No habits scheduled for this day</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedHabits.map(habit => {
                        const done = isCompletedOnDate(habit, selectedDateStr);
                        const IC = getIconComponent(habit.icon);
                        const isPast = selectedDate < new Date(new Date().setHours(0, 0, 0, 0));
                        const isCurrentDay = isToday(selectedDate);
                        const canEdit = isCurrentDay; // Only allow editing for today

                        return (
                          <motion.div
                            key={habit.id}
                            layout
                            className="flex items-center gap-3 p-3 rounded-xl"
                            style={{
                              background: done ? `${habit.color}12` : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${done ? habit.color + '25' : 'rgba(255,255,255,0.06)'}`,
                            }}
                          >
                            {IC && (
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                style={{ background: `${habit.color}20` }}>
                                <IC size={15} style={{ color: habit.color }} />
                              </div>
                            )}
                            <span className="text-white text-sm flex-1 truncate">{habit.name}</span>
                            {canEdit && (
                              <button
                                onClick={async () => {
                                  try {
                                    await toggleCompletion(habit.id, selectedDateStr);
                                  } catch (err: any) {
                                    toast.error(err?.message || 'Failed to update completion.');
                                  }
                                }}
                                aria-label={`Toggle ${habit.name}`}
                                className="w-7 h-7 rounded-full flex items-center justify-center transition-all flex-shrink-0"
                                style={{
                                  background: done ? habit.color : 'rgba(255,255,255,0.06)',
                                  border: `2px solid ${done ? habit.color : 'rgba(255,255,255,0.15)'}`,
                                }}
                              >
                                {done
                                  ? <Check size={12} className="text-white" strokeWidth={3} />
                                  : <Circle size={8} className="text-white/30" />
                                }
                              </button>
                            )}
                            {isPast && !canEdit && (
                              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                                style={{
                                  background: done ? habit.color : 'rgba(255,255,255,0.03)',
                                  border: `2px solid ${done ? habit.color : 'rgba(255,255,255,0.1)'}`,
                                }}>
                                {done
                                  ? <Check size={12} className="text-white" strokeWidth={3} />
                                  : <Circle size={8} className="text-white/20" />
                                }
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                  {selectedHabits.length > 0 && selectedDate > new Date(new Date().setHours(23, 59, 59, 999)) && (
                    <p className="text-white/30 text-xs text-center mt-3">
                      Future dates cannot be marked complete yet.
                    </p>
                  )}
                  {selectedHabits.length > 0 && selectedDate < new Date(new Date().setHours(0, 0, 0, 0)) && (
                    <p className="text-white/30 text-xs text-center mt-3">
                      Past records are read-only here. Use Dashboard to backfill yesterday.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Monthly Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 p-5 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <h4 className="text-white/60 text-xs mb-3">This Month Summary</h4>
            {habits.slice(0, 4).map(h => {
              const rate = (() => {
                const start = startOfMonth(currentMonth);
                const end = new Date() < endOfMonth(currentMonth) ? new Date() : endOfMonth(currentMonth);
                const days = eachDayOfInterval({ start, end });
                const sched = days.filter(d => {
                  if (h.schedule.type === 'daily') return true;
                  if (h.schedule.type === 'weekly') return h.schedule.days?.includes(d.getDay()) ?? false;
                  return false;
                });
                const done = sched.filter(d => isCompletedOnDate(h, format(d, 'yyyy-MM-dd'))).length;
                return sched.length > 0 ? Math.round((done / sched.length) * 100) : 0;
              })();
              return (
                <div key={h.id} className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/65 truncate">{h.name}</span>
                    <span style={{ color: h.color }}>{rate}%</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${rate}%` }}
                      className="h-full rounded-full"
                      style={{ background: h.color }}
                    />
                  </div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
