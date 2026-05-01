import { createBrowserRouter, Navigate } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import Dashboard from './pages/Dashboard';
import HabitsPage from './pages/HabitsPage';
import CalendarPage from './pages/CalendarPage';
import AnalyticsPage from './pages/AnalyticsPage';
import HabitDetailPage from './pages/HabitDetailPage';
import SettingsPage from './pages/SettingsPage';
import { getToken } from './services/api';

import ErrorPage from './pages/ErrorPage';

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

export const router = createBrowserRouter([
  {
    path: '/',
    errorElement: <ErrorPage />,
    element: (
      <PublicOnlyRoute>
        <LandingPage />
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/login',
    errorElement: <ErrorPage />,
    element: (
      <PublicOnlyRoute>
        <LoginPage initialMode="signin" />
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/register',
    errorElement: <ErrorPage />,
    element: (
      <PublicOnlyRoute>
        <LoginPage initialMode="signup" />
      </PublicOnlyRoute>
    ),
  },
  {
    path: '/reset-password',
    errorElement: <ErrorPage />,
    element: <ResetPasswordPage />,
  },
  {
    path: '/',
    errorElement: <ErrorPage />,
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard',   element: <Dashboard /> },
      { path: 'habits',      element: <HabitsPage /> },
      { path: 'calendar',    element: <CalendarPage /> },
      { path: 'analytics',   element: <AnalyticsPage /> },
      { path: 'habit/:id',   element: <HabitDetailPage /> },
      { path: 'settings',    element: <SettingsPage /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
