import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AppProvider, useApp } from './context/AppContext';
import { Toaster } from 'sonner';
import '../styles/fonts.css';
import { motion } from 'motion/react';
import { RhythmLogoMark } from './components/common/RhythmLogo';

/** Full-screen loading screen shown while JWT is being verified on startup */
function AppLoader() {
  const { isLoading } = useApp();

  if (!isLoading) return <RouterProvider router={router} />;

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: '#08080f' }}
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
        <p className="text-white/40 text-sm">Loading Rhythm…</p>
      </motion.div>
    </div>
  );
}

export default function App() {
  // Update browser tab title
  useEffect(() => {
    document.title = '🎵 Rhythm — Build Daily Habits & Track Streaks';
    // Also update favicon if needed
    const favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;
    if (favicon) {
      favicon.href = '/rhythm-icon.svg';
    }
  }, []);

  return (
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
  );
}
