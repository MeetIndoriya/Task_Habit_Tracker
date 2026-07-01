import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { getToken } from './services/api';
import { RhythmLogoMark } from './components/common/RhythmLogo';
import { motion } from 'motion/react';
import {
  DashboardSkeleton,
  HabitsPageSkeleton,
  CalendarPageSkeleton,
  AnalyticsPageSkeleton,
  HabitDetailSkeleton,
  SettingsPageSkeleton,
} from './components/common/Skeleton';

// ── Lazy load pages ───────────────────────────────────────────
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const HabitsPage = lazy(() => import('./pages/HabitsPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const HabitDetailPage = lazy(() => import('./pages/HabitDetailPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const ErrorPage = lazy(() => import('./pages/ErrorPage'));

/** Redirect to /login if no JWT token */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  if (!getToken()) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

/** Redirect to /dashboard if already authenticated */
function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  if (getToken()) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

/** Beautiful fullscreen suspense fallback */
function FullScreenSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ background: '#08080f' }}
          role="status"
          aria-label="Loading page"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            >
              <RhythmLogoMark size={48} />
            </motion.div>
            <p className="text-white/40 text-sm">Loading Rhythm…</p>
          </motion.div>
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

/** Page-aware skeleton suspense — shows the matching skeleton layout while lazy-loading */
function PageSkeleton({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <FullScreenSuspense><ErrorPage /></FullScreenSuspense>,
    element: (
      <PublicOnlyRoute>
        <FullScreenSuspense>
          <LandingPage />
        </FullScreenSuspense>
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/login',
    errorElement: <FullScreenSuspense><ErrorPage /></FullScreenSuspense>,
    element: (
      <PublicOnlyRoute>
        <FullScreenSuspense>
          <LoginPage initialMode="signin" />
        </FullScreenSuspense>
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/register',
    errorElement: <FullScreenSuspense><ErrorPage /></FullScreenSuspense>,
    element: (
      <PublicOnlyRoute>
        <FullScreenSuspense>
          <LoginPage initialMode="signup" />
        </FullScreenSuspense>
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/reset-password',
    errorElement: <FullScreenSuspense><ErrorPage /></FullScreenSuspense>,
    element: (
      <FullScreenSuspense>
        <ResetPasswordPage />
      </FullScreenSuspense>
    ),
  },
  {
    path: '/',
    errorElement: <FullScreenSuspense><ErrorPage /></FullScreenSuspense>,
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard',   element: <PageSkeleton fallback={<DashboardSkeleton />}><Dashboard /></PageSkeleton> },
      { path: 'habits',      element: <PageSkeleton fallback={<HabitsPageSkeleton />}><HabitsPage /></PageSkeleton> },
      { path: 'calendar',    element: <PageSkeleton fallback={<CalendarPageSkeleton />}><CalendarPage /></PageSkeleton> },
      { path: 'analytics',   element: <PageSkeleton fallback={<AnalyticsPageSkeleton />}><AnalyticsPage /></PageSkeleton> },
      { path: 'habit/:id',   element: <PageSkeleton fallback={<HabitDetailSkeleton />}><HabitDetailPage /></PageSkeleton> },
      { path: 'settings',    element: <PageSkeleton fallback={<SettingsPageSkeleton />}><SettingsPage /></PageSkeleton> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

