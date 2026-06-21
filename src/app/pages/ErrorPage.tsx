import { useRouteError, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

export default function ErrorPage() {
  const error = useRouteError() as any;
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#08080f' }} role="alert" aria-label="Error page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full p-8 rounded-3xl text-center relative overflow-hidden"
        style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          boxShadow: '0 0 40px rgba(239, 68, 68, 0.05)',
        }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{ background: 'linear-gradient(90deg, #ef4444, #f97316)' }}
        />
        
        <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
          <AlertTriangle size={32} className="text-red-500" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          Oops! Something went wrong
        </h1>
        
        <p className="text-white/60 mb-6 text-sm">
          {error?.statusText || error?.message || "An unexpected error occurred. We're looking into it."}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => window.location.reload()}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-sm font-semibold transition-colors"
            style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)')}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
          
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white text-sm font-semibold transition-colors"
            style={{ background: 'var(--accent)' }}
          >
            <Home size={16} />
            Go Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}
