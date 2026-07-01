/**
 * AppContext.tsx
 * Global state for Rhythm Habit Tracker — backed by SQL Server via FastAPI.
 *
 * Auth flow:
 *   1. On app load: check for JWT in localStorage → call GET /api/user/profile
 *   2. Login/Register: call API → store JWT → load habits
 *   3. All habit mutations call the API (with optimistic UI updates)
 */
import {
  createContext, useContext, useState, useEffect,
  useCallback, useMemo, useRef, type ReactNode,
} from 'react';
import { format, subDays, isSameDay, parseISO } from 'date-fns';
import {
  authApi, habitsApi, userApi,
  getToken, setToken, clearToken,
  type ApiHabit, type AuthResponse,
} from '../services/api';
import type { Habit, HabitSchedule, HabitReminder, UserProfile } from '../types';

// ── Streak helpers ────────────────────────────────────────────

function isScheduledDay(date: Date, schedule: any): boolean {
  if (!schedule || schedule.type === 'daily') return true;
  if (schedule.type === 'weekly' && schedule.days) {
    const dayOfWeek = date.getDay();
    return schedule.days.includes(dayOfWeek);
  }
  return true; // Default to true if schedule is unclear
}

function computeStreak(completedDates: string[], schedule?: any): number {
  if (!completedDates.length) return 0;
  const sorted = [...completedDates].sort().reverse();
  const today = new Date();
  const yesterday = subDays(today, 1);
  const todayStr = format(today, 'yyyy-MM-dd');
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd');
  
  // Check if today or yesterday is the most recent completion
  let startDate: string | null = null;
  if (sorted[0] === todayStr) {
    startDate = todayStr;
  } else if (sorted[0] === yesterdayStr) {
    startDate = yesterdayStr;
  } else {
    // Check if the most recent completion is within a gap of non-scheduled days
    let checkDate = today;
    let daysBack = 0;
    
    while (daysBack <= 365) {
      const checkDateStr = format(checkDate, 'yyyy-MM-dd');
      if (checkDateStr === sorted[0]) {
        startDate = sorted[0];
        break;
      }
      if (isScheduledDay(checkDate, schedule)) {
        // This is a scheduled day but no completion, and it's after our last completion
        // So the streak is 0
        return 0;
      }
      checkDate = subDays(checkDate, 1);
      daysBack++;
    }
    
    if (!startDate) return 0;
  }
  
  let streak = 1;
  let currentDate = parseISO(startDate);
  
  for (let i = 1; i < sorted.length; i++) {
    const prevStr = sorted[i - 1];
    const currStr = sorted[i];
    const prevDate = parseISO(prevStr);
    const currDate = parseISO(currStr);
    
    // Move backwards from prevDate to currDate, counting only scheduled days
    let checkDate = subDays(prevDate, 1);
    let foundScheduledDayInGap = false;
    let foundCurrentDate = false;
    let daysBack = 0;
    
    while (daysBack <= 365 && checkDate >= currDate) {
      if (isScheduledDay(checkDate, schedule)) {
        if (isSameDay(checkDate, currDate)) {
          streak++;
          foundCurrentDate = true;
          break;
        } else {
          // This is a scheduled day between completions that was MISSED
          return streak;
        }
      }
      checkDate = subDays(checkDate, 1);
      daysBack++;
    }
    
    if (!foundCurrentDate) break;
  }
  
  return streak;
}

function computeLongestStreak(completedDates: string[], schedule?: any): number {
  if (!completedDates.length) return 0;
  const sorted = [...completedDates].sort();
  let longest = 1, current = 1;
  
  for (let i = 1; i < sorted.length; i++) {
    const prevStr = sorted[i - 1];
    const currStr = sorted[i];
    const prevDate = parseISO(prevStr);
    const currDate = parseISO(currStr);
    
    // Check if prevDate is the previous scheduled day before currDate
    let checkDate = subDays(currDate, 1);
    let foundScheduledDay = false;
    let daysBack = 0;
    
    while (daysBack <= 365 && checkDate >= prevDate) {
      if (isScheduledDay(checkDate, schedule)) {
        foundScheduledDay = true;
        if (isSameDay(checkDate, prevDate)) {
          current++;
          longest = Math.max(longest, current);
          break;
        } else {
          // Streak broken because there is a scheduled day between prevDate and currDate
          break;
        }
      }
      checkDate = subDays(checkDate, 1);
      daysBack++;
    }
    
    if (!foundScheduledDay || !isSameDay(checkDate, prevDate)) {
      current = 1;
    }
  }
  
  return longest;
}

function apiHabitToHabit(a: ApiHabit): Habit {
  const streak        = computeStreak(a.completedDates, a.schedule);
  const longestStreak = computeLongestStreak(a.completedDates, a.schedule);
  return {
    id:             a.id,
    name:           a.name,
    description:    a.description,
    icon:           a.icon,
    color:          a.color,
    category:       a.category,
    schedule:       a.schedule as HabitSchedule,
    reminder:       a.reminder as HabitReminder,
    streak,
    longestStreak,
    completedDates: a.completedDates,
    createdAt:      a.createdAt,
  };
}

// ── Context type ──────────────────────────────────────────────

interface AppContextType {
  // Auth
  user:        UserProfile | null;
  isLoading:   boolean;
  authError:   string | null;
  isFirstLogin: boolean;

  login:    (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout:   () => void;
  updateUser: (changes: Partial<UserProfile>) => Promise<void>;
  dismissTutorial: () => void;

  // Habits
  habits: Habit[];
  habitsLoading: boolean;

  addHabit:         (h: Omit<Habit, 'id' | 'streak' | 'longestStreak' | 'completedDates' | 'createdAt'>) => Promise<void>;
  updateHabit:      (id: string, h: Partial<Habit>) => Promise<void>;
  deleteHabit:      (id: string) => Promise<void>;
  toggleCompletion: (habitId: string, dateStr?: string) => Promise<void>;

  // Helpers (all pure / computed)
  getHabitsForDate:         (date: Date) => Habit[];
  isCompletedOnDate:        (habit: Habit, dateStr: string) => boolean;
  getCompletionRateForRange:(habit: Habit, days: number) => number;

  // UI State
  accentColor: string;
  setAccentColor: (color: string) => void;
  theme: 'dark' | 'luxury-light';
  setTheme: (theme: 'dark' | 'luxury-light') => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}

// ── Provider ──────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [user,         setUser]         = useState<UserProfile | null>(null);
  const [isLoading,    setIsLoading]    = useState(true);   // initial auth check
  const [authError,    setAuthError]    = useState<string | null>(null);
  const [isFirstLogin, setIsFirstLogin] = useState(false);

  const [habits,        setHabits]        = useState<Habit[]>([]);
  const [habitsLoading, setHabitsLoading] = useState(false);

  // Load accent color from localStorage or use default
  const [accentColor, setAccentColorState] = useState(() => {
    return localStorage.getItem('rhythm_accent') || '#00ed64';
  });

  const setAccentColor = useCallback((color: string) => {
    setAccentColorState(color);
    localStorage.setItem('rhythm_accent', color);
  }, []);

  // Theme is locked to dark mode by default
  const theme = 'dark';
  const setTheme = useCallback((newTheme: 'dark' | 'luxury-light') => {
    // Keep it strictly dark mode
  }, []);

  // Apply dark class and accent color CSS variables dynamically
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('luxury-light');
    document.documentElement.style.colorScheme = 'dark';
    
    document.documentElement.style.setProperty('--accent', accentColor);
    document.documentElement.style.setProperty('--accent-glow', `${accentColor}40`);
    document.documentElement.style.setProperty('--accent-bg', `${accentColor}20`);
    document.documentElement.style.setProperty('--primary', accentColor);
    document.documentElement.style.setProperty('--ring', accentColor);
    document.documentElement.style.setProperty('--sidebar-primary', accentColor);
    document.documentElement.style.setProperty('--chart-1', accentColor);
  }, [accentColor]);

  // ── Load habits from API ────────────────────────────────────

  const loadHabits = useCallback(async () => {
    setHabitsLoading(true);
    try {
      const apiHabits = await habitsApi.getAll();
      setHabits(apiHabits.map(apiHabitToHabit));
    } catch (e) {
      console.error('Failed to load habits:', e);
    } finally {
      setHabitsLoading(false);
    }
  }, []);

  // ── Initial auth restore ────────────────────────────────────

  useEffect(() => {
    const restore = async () => {
      const token = getToken();
      if (!token) { setIsLoading(false); return; }

      try {
        const profile = await userApi.getProfile();
        setUser({
          id:           profile.id,
          name:         profile.name,
          email:        profile.email,
          avatar:       profile.avatar,
          notifications: profile.notifications,
          weekStartsOn: profile.weekStartsOn as 0 | 1,
        });
        await loadHabits();
      } catch (_) {
        // Token invalid/expired — clear it
        clearToken();
      } finally {
        setIsLoading(false);
      }
    };
    restore();
  }, []);

  // ── Listen for cross-tab storage changes ─────────────────────

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'rhythm_token') {
        if (!e.newValue) {
          // Token removed in another tab -> logout
          setUser(null);
          setHabits([]);
        } else {
          // Token changed in another tab -> reload everything
          window.location.reload();
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ── Auth actions ────────────────────────────────────────────

  const _onAuthSuccess = useCallback(async (res: AuthResponse, firstLogin: boolean) => {
    setToken(res.token);
    setUser({
      id:           res.user_id,
      name:         res.name,
      email:        res.email,
      avatar:       res.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(res.name)}&background=7c3aed&color=fff`,
      notifications: res.notifications,
      weekStartsOn: res.week_starts_on as 0 | 1,
    });
    setIsFirstLogin(firstLogin || res.is_first_login);
    setAuthError(null);
    await loadHabits();
  }, [loadHabits]);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    // Clear old state before login
    setUser(null);
    setHabits([]);
    try {
      const res = await authApi.login({ email, password });
      await _onAuthSuccess(res, false);
    } catch (err: any) {
      setAuthError(err.message);
      throw err;
    }
  }, [_onAuthSuccess]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setAuthError(null);
    // Clear old state before registration
    setUser(null);
    setHabits([]);
    try {
      const res = await authApi.register({ name, email, password });
      await _onAuthSuccess(res, true);
    } catch (err: any) {
      setAuthError(err.message);
      throw err;
    }
  }, [_onAuthSuccess]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setHabits([]);
    setIsFirstLogin(false);
    setAuthError(null);
  }, []);

  const dismissTutorial = useCallback(() => setIsFirstLogin(false), []);

  const updateUser = useCallback(async (changes: Partial<UserProfile>) => {
    if (!user) return;
    // Optimistic update
    setUser(prev => prev ? { ...prev, ...changes, weekStartsOn: changes.weekStartsOn ?? prev.weekStartsOn } : prev);
    try {
      const updated = await userApi.updateProfile({
        name:           changes.name,
        avatar:         changes.avatar,
        notifications:  changes.notifications,
        week_starts_on: changes.weekStartsOn,
      });
      setUser(prev => prev ? { ...prev, ...updated, weekStartsOn: updated.weekStartsOn as 0 | 1 } : prev);
    } catch (e) {
      console.error('Failed to update profile:', e);
      // We should ideally revert the optimistic update here if it failed
    }
  }, [user]);

  // ── Habit actions ───────────────────────────────────────────

  const addHabit = useCallback(async (
    h: Omit<Habit, 'id' | 'streak' | 'longestStreak' | 'completedDates' | 'createdAt'>
  ) => {
    const days = h.schedule.type === 'daily' ? [0,1,2,3,4,5,6] : (h.schedule.days ?? []);
    const apiHabit = await habitsApi.create({
      name:             h.name,
      description:      h.description,
      icon:             h.icon,
      color:            h.color,
      category:         h.category,
      schedule_type:    h.schedule.type,
      schedule_days:    days,
      reminder_enabled: h.reminder.enabled,
      reminder_time:    h.reminder.time,
    });
    setHabits(prev => [apiHabitToHabit(apiHabit), ...prev]);
  }, []);

  const updateHabit = useCallback(async (id: string, changes: Partial<Habit>) => {
    // Optimistic update
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...changes } : h));

    try {
      const days = changes.schedule?.type === 'daily'
        ? [0,1,2,3,4,5,6]
        : (changes.schedule?.days ?? undefined);

      await habitsApi.update(id, {
        name:             changes.name,
        description:      changes.description,
        icon:             changes.icon,
        color:            changes.color,
        category:         changes.category,
        schedule_type:    changes.schedule?.type,
        schedule_days:    days,
        reminder_enabled: changes.reminder?.enabled,
        reminder_time:    changes.reminder?.time,
      });
    } catch (e) {
      // Revert optimistic update
      await loadHabits();
      throw e;
    }
  }, [loadHabits]);

  const deleteHabit = useCallback(async (id: string) => {
    // Optimistic remove
    setHabits(prev => prev.filter(h => h.id !== id));
    try {
      await habitsApi.delete(id);
    } catch (e) {
      await loadHabits(); // revert
      throw e;
    }
  }, [loadHabits]);

  const toggleCompletion = useCallback(async (habitId: string, dateStr?: string) => {
    const today = dateStr || format(new Date(), 'yyyy-MM-dd');

    // Optimistic update
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const isNowCompleted = !h.completedDates.includes(today);
      const newDates = isNowCompleted
        ? [...h.completedDates, today]
        : h.completedDates.filter(d => d !== today);
      return {
        ...h,
        completedDates: newDates,
        streak:         computeStreak(newDates, h.schedule),
        longestStreak:  Math.max(h.longestStreak, computeLongestStreak(newDates, h.schedule)),
      };
    }));

    try {
      await habitsApi.toggle(habitId, today);
    } catch (e) {
      // Revert on error
      await loadHabits();
      throw e;
    }
  }, [loadHabits]);

  // ── Pure helpers ────────────────────────────────────────────

  const getHabitsForDate = useCallback((date: Date): Habit[] => {
    const dayOfWeek = date.getDay();
    return habits.filter(h => {
      const { type, days } = h.schedule as any;
      if (type === 'daily')  return true;
      if (type === 'weekly') return (days as number[])?.includes(dayOfWeek) ?? false;
      return false;
    });
  }, [habits]);

  const isCompletedOnDate = useCallback((habit: Habit, dateStr: string): boolean => {
    return habit.completedDates.includes(dateStr);
  }, []);

  const getCompletionRateForRange = useCallback(
    (habit: Habit, days: number): number => {
      let scheduled = 0, completed = 0;
      for (let i = 0; i < days; i++) {
        const date    = subDays(new Date(), i);
        const dateStr = format(date, 'yyyy-MM-dd');
        const dayOfWeek = date.getDay();
        const { type, days: sdays } = habit.schedule as any;
        let isScheduled = false;
        if (type === 'daily')  isScheduled = true;
        else if (type === 'weekly') isScheduled = sdays?.includes(dayOfWeek) ?? false;
        if (isScheduled) {
          scheduled++;
          if (habit.completedDates.includes(dateStr)) completed++;
        }
      }
      return scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
    },
    []
  );

  // ── Context value ───────────────────────────────────────────

  const contextValue = useMemo(() => ({
    user, isLoading, authError, isFirstLogin,
    login, register, logout, updateUser, dismissTutorial,
    habits, habitsLoading,
    addHabit, updateHabit, deleteHabit, toggleCompletion,
    getHabitsForDate, isCompletedOnDate, getCompletionRateForRange,
    accentColor, setAccentColor,
    theme, setTheme,
  }), [
    user, isLoading, authError, isFirstLogin,
    login, register, logout, updateUser, dismissTutorial,
    habits, habitsLoading,
    addHabit, updateHabit, deleteHabit, toggleCompletion,
    getHabitsForDate, isCompletedOnDate, getCompletionRateForRange,
    accentColor, setAccentColor,
    theme, setTheme,
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}
