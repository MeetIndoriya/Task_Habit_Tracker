/**
 * api.ts
 * Central HTTP client for all backend API calls.
 * All requests include the stored JWT token automatically.
 */

const BASE = '/api';

// ── Auth token helpers ────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem('rhythm_token');
}

export function setToken(token: string) {
  localStorage.setItem('rhythm_token', token);
}

export function clearToken() {
  localStorage.removeItem('rhythm_token');
}

// ── Base request ──────────────────────────────────────────────

const REQUEST_TIMEOUT_MS = 30_000; // 30 second timeout

async function request<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  // Add timeout via AbortController
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE}${endpoint}`, { 
      ...options, 
      headers,
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) {
      // Auto-clear token and redirect on authentication failure
      if (res.status === 401) {
        clearToken();
      }

      let msg = `Request failed (${res.status})`;
      try {
        const err = await res.json();
        // Sanitize error: never display raw server internals to user
        msg = typeof err.detail === 'string' ? err.detail : msg;
      } catch (_) {}
      throw new Error(msg);
    }

    if (res.status === 204) return undefined as T;
    return res.json() as Promise<T>;
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ── Types ─────────────────────────────────────────────────────

export interface AuthResponse {
  token:           string;
  user_id:         string;
  name:            string;
  email:           string;
  avatar:          string | null;
  notifications:   boolean;
  week_starts_on:  number;
  is_first_login:  boolean;
}

export interface HabitSchedule {
  type: 'daily' | 'weekly' | 'custom';
  days?: number[];
}

export interface ApiHabit {
  id:             string;
  name:           string;
  description:    string;
  icon:           string;
  color:          string;
  category:       string;
  schedule:       HabitSchedule;
  reminder:       { enabled: boolean; time: string };
  streak:         number;
  longestStreak:  number;
  completedDates: string[];
  createdAt:      string;
  isDefault:      boolean;
}

export interface UserProfile {
  id:            string;
  name:          string;
  email:         string;
  avatar:        string;
  notifications: boolean;
  weekStartsOn:  number;
}

export interface CreateHabitPayload {
  name:             string;
  description?:     string;
  icon?:            string;
  color?:           string;
  category?:        string;
  schedule_type?:   string;
  schedule_days?:   number[];
  reminder_enabled?: boolean;
  reminder_time?:   string;
}

export interface UpdateHabitPayload extends Partial<CreateHabitPayload> {}

// ── Auth endpoints ────────────────────────────────────────────

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body:   JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body:   JSON.stringify(payload),
    }),

  requestPasswordReset: (email: string) =>
    request<{ success: boolean; message: string; token?: string }>('/auth/request-password-reset', {
      method: 'POST',
      body:   JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    request<{ success: boolean; message: string }>('/auth/reset-password', {
      method: 'POST',
      body:   JSON.stringify({ token, password }),
    }),
};

// ── Habits endpoints ──────────────────────────────────────────

export const habitsApi = {
  getAll: () =>
    request<ApiHabit[]>('/habits'),

  create: (payload: CreateHabitPayload) =>
    request<ApiHabit>('/habits', {
      method: 'POST',
      body:   JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateHabitPayload) =>
    request<ApiHabit>(`/habits/${id}`, {
      method: 'PUT',
      body:   JSON.stringify(payload),
    }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/habits/${id}`, { method: 'DELETE' }),

  toggle: (id: string, date: string) =>
    request<{ success: boolean; is_completed: boolean; date: string }>(
      `/habits/${id}/toggle`,
      { method: 'POST', body: JSON.stringify({ date }) }
    ),
};

// ── User endpoints ────────────────────────────────────────────

export const userApi = {
  getProfile: () =>
    request<UserProfile>('/user/profile'),

  updateProfile: (payload: Partial<UserProfile & { week_starts_on: number }>) =>
    request<UserProfile>('/user/profile', {
      method: 'PUT',
      body:   JSON.stringify(payload),
    }),

  getStats: () =>
    request<{
      total_habits: number;
      completed_today: number;
      total_completions: number;
      last_completion: string | null;
    }>('/user/stats'),

  sendDemoEmail: () =>
    request<{ success: boolean; message: string }>('/user/demo-email', { method: 'POST' }),

  deleteAccount: () =>
    request<{ success: boolean }>('/user/account', { method: 'DELETE' }),
};

// ── Notifications endpoints ────────────────────────────────────

export interface NotificationPayload {
  id: string;
  user_id: string;
  type: 'habit_reminder' | 'habit_missed' | 'weekly_digest' | 'milestone' | 'streak_lost';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  habit_id?: string;
}

export interface DigestSettingsPayload {
  enabled: boolean;
  frequency: 'weekly' | 'daily';
  day_of_week?: number;
  time?: string;
}

export const notificationsApi = {
  getAll: () =>
    request<NotificationPayload[]>('/notifications'),

  getUnread: () =>
    request<NotificationPayload[]>('/notifications/unread'),

  markAsRead: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'POST' }),

  markAllAsRead: () =>
    request<{ success: boolean }>('/notifications/read-all', { method: 'POST' }),

  delete: (id: string) =>
    request<{ success: boolean }>(`/notifications/${id}`, { method: 'DELETE' }),

  deleteAll: () =>
    request<{ success: boolean }>('/notifications', { method: 'DELETE' }),

  getSettings: () =>
    request<DigestSettingsPayload | null>('/notifications/settings'),

  updateSettings: (payload: DigestSettingsPayload) =>
    request<{ success: boolean; settings: DigestSettingsPayload }>('/notifications/settings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendTestDigest: () =>
    request<{ success: boolean; message: string }>('/notifications/send-test-digest', { method: 'POST' }),

  // Backward compatibility aliases
  getDigestSettings: () => notificationsApi.getSettings(),
  updateDigestSettings: (payload: DigestSettingsPayload) => notificationsApi.updateSettings(payload),
};

// ── Health check ──────────────────────────────────────────────

export const checkHealth = () =>
  request<{ status: string; database: string }>('/health');
