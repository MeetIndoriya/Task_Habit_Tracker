import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster } from 'sonner';
import '../styles/fonts.css';
import { motion } from 'motion/react';
import { RhythmLogoMark } from './components/common/RhythmLogo';
import { SentryErrorBoundary } from './services/sentry';

/** Full-screen loading screen shown while JWT is being verified on startup */
function AppLoader() {
  const { isLoading } = useApp();

  if (!isLoading) return <RouterProvider router={router} />;

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: '#08080f' }}
      role="status"
      aria-label="Loading application"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        >
          <RhythmLogoMark size={56} />
        </motion.div>
        <p className="text-white/40 text-sm" aria-live="polite">Loading Habitry…</p>
      </motion.div>
    </div>
  );
}

/** Sentry error fallback UI */
function SentryFallback({ error, resetError }: { error: unknown; componentStack: string; eventId: string; resetError: () => void }) {
  const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred. Our team has been notified.';
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: '#08080f' }}
      role="alert"
    >
      <div className="max-w-md w-full p-8 rounded-3xl text-center" style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(239,68,68,0.2)',
      }}>
        <h1 className="text-xl font-bold text-white mb-3">Something went wrong</h1>
        <p className="text-white/60 text-sm mb-6">
          {errorMessage}
        </p>
        <button
          onClick={resetError}
          className="px-6 py-3 rounded-xl text-white font-semibold text-sm"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

export default function App() {
  // Update browser tab title
  useEffect(() => {
    document.title = 'Habitry — Build Daily Habits & Track Streaks';
    // Also update favicon if needed
    const favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;
    if (favicon) {
      favicon.href = '/logo.svg';
    }
  }, []);

  return (
    <SentryErrorBoundary fallback={SentryFallback} showDialog={false}>
      <AppProvider>
        <AppLoader />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a3e',
              border: '1px solid rgba(124,58,237,0.3)',
              color: '#f1f5f9',
            },
          }}
        />
      </AppProvider>
    </SentryErrorBoundary>
  );
}

