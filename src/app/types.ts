export type ScheduleType = 'daily' | 'weekly' | 'custom';

export interface HabitSchedule {
  type: ScheduleType;
  days?: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  customDates?: string[]; // YYYY-MM-DD
}

export interface HabitReminder {
  enabled: boolean;
  time: string; // HH:mm
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: string;
  schedule: HabitSchedule;
  reminder: HabitReminder;
  streak: number;
  longestStreak: number;
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  notifications: boolean;
  weekStartsOn: 0 | 1;
}

export type ViewType = 'grid' | 'list';
export type FilterType = 'all' | 'today' | 'completed' | 'pending';

export interface Notification {
  id: string;
  user_id: string;
  type: 'habit_reminder' | 'habit_missed' | 'weekly_digest' | 'milestone' | 'streak_lost';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  habit_id?: string;
}

export interface EmailDigestSettings {
  enabled: boolean;
  frequency: 'weekly' | 'daily';
  day_of_week?: number; // 0-6, only for weekly
  time?: string; // HH:mm format
}

export interface DigestEmail {
  id: string;
  user_id: string;
  subject: string;
  sent_at: string;
  completed_count: number;
  pending_count: number;
  streak_updates: string[];
}
