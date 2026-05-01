import { useMemo, useState } from 'react';
import { format, subDays, startOfWeek, addDays, differenceInWeeks, parseISO } from 'date-fns';
import type { Habit } from '../../types';

interface HeatmapGridProps {
  habit: Habit;
  weeks?: number;
}

const INTENSITY_COLORS = [
  'rgba(255,255,255,0.06)',
  'rgba(124,58,237,0.25)',
  'rgba(124,58,237,0.5)',
  'rgba(124,58,237,0.75)',
  'rgba(124,58,237,1)',
];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function HeatmapGrid({ habit, weeks = 52 }: HeatmapGridProps) {
  const [tooltip, setTooltip] = useState<{ date: string; completed: boolean; scheduled: boolean; x: number; y: number } | null>(null);

  const data = useMemo(() => {
    const today = new Date();
    const startDate = subDays(today, weeks * 7 - 1);
    const weekStart = startOfWeek(startDate, { weekStartsOn: 0 });
    const cells: { date: string; intensity: number; completed: boolean; scheduled: boolean }[][] = [];
    let currentWeek: { date: string; intensity: number; completed: boolean; scheduled: boolean }[] = [];

    let d = weekStart;
    while (d <= today) {
      const dateStr = format(d, 'yyyy-MM-dd');
      const completed = habit.completedDates.includes(dateStr);
      const dayOfWeek = d.getDay();
      let scheduled = false;
      if (habit.schedule.type === 'daily') scheduled = true;
      else if (habit.schedule.type === 'weekly') scheduled = habit.schedule.days?.includes(dayOfWeek) ?? false;
      else if (habit.schedule.type === 'custom') scheduled = habit.schedule.customDates?.includes(dateStr) ?? false;

      currentWeek.push({ date: dateStr, intensity: completed ? 4 : (scheduled ? 1 : 0), completed, scheduled });

      if (currentWeek.length === 7) {
        cells.push(currentWeek);
        currentWeek = [];
      }
      d = addDays(d, 1);
    }
    if (currentWeek.length > 0) cells.push(currentWeek);
    return cells;
  }, [habit, weeks]);

  const monthPositions = useMemo(() => {
    const positions: { month: string; col: number }[] = [];
    let lastMonth = -1;
    data.forEach((week, col) => {
      const firstDay = week.find(d => d.date);
      if (!firstDay) return;
      const date = parseISO(firstDay.date);
      const month = date.getMonth();
      if (month !== lastMonth) {
        positions.push({ month: MONTH_LABELS[month], col });
        lastMonth = month;
      }
    });
    return positions;
  }, [data]);

  return (
    <div className="relative overflow-x-auto">
      {/* Month labels */}
      <div className="flex mb-1 pl-8" style={{ gap: '2px' }}>
        {data.map((_, col) => {
          const pos = monthPositions.find(p => p.col === col);
          return (
            <div key={col} style={{ width: '12px', flexShrink: 0 }}>
              {pos && (
                <span className="text-[10px] text-white/40 whitespace-nowrap">{pos.month}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex" style={{ gap: '2px' }}>
        {/* Day labels */}
        <div className="flex flex-col mr-1" style={{ gap: '2px' }}>
          {DAY_LABELS.map((day, i) => (
            <div key={day} className="flex items-center" style={{ height: '12px' }}>
              {i % 2 === 1 && (
                <span className="text-[9px] text-white/40 leading-none">{day}</span>
              )}
            </div>
          ))}
        </div>

        {/* Grid */}
        {data.map((week, wi) => (
          <div key={wi} className="flex flex-col" style={{ gap: '2px' }}>
            {week.map((cell, di) => (
              <div
                key={di}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '2px',
                  backgroundColor: cell.completed
                    ? INTENSITY_COLORS[4]
                    : cell.scheduled
                    ? INTENSITY_COLORS[1]
                    : INTENSITY_COLORS[0],
                  cursor: 'pointer',
                  transition: 'transform 0.1s',
                }}
                onMouseEnter={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setTooltip({ date: cell.date, completed: cell.completed, scheduled: cell.scheduled, x: rect.left, y: rect.top });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 px-3 py-2 rounded-lg text-xs pointer-events-none"
          style={{
            top: tooltip.y - 40,
            left: tooltip.x,
            background: 'rgba(15,15,30,0.95)',
            border: '1px solid rgba(124,58,237,0.3)',
            color: '#e2e8f0',
          }}
        >
          <span className={tooltip.completed ? 'text-violet-400' : 'text-white/50'}>
            {tooltip.completed ? '✓ Completed' : (tooltip.scheduled ? '✕ Missed' : '○ Not scheduled')}
          </span>
          <div className="text-white/40 mt-0.5">{tooltip.date}</div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3 justify-end">
        <span className="text-[10px] text-white/40">Less</span>
        {[0,1,2,3,4].map(i => (
          <div key={i} style={{ width: '12px', height: '12px', borderRadius: '2px', backgroundColor: INTENSITY_COLORS[i] }} />
        ))}
        <span className="text-[10px] text-white/40">More</span>
      </div>
    </div>
  );
}
