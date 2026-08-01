import { useState, lazy, Suspense } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, ListTodo, Calendar, BarChart3, Settings,
  ChevronLeft, ChevronRight, LogOut, Menu, X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { format } from 'date-fns';
import { RhythmLogoMark } from '../common/RhythmLogo';
import { NotificationPanel } from '../common/NotificationPanel';
import { ProfileDropdown } from '../common/ProfileDropdown';

// Lazy load the heavy WebGL shader background
const LiteShaderBackground = lazy(() => import('../landing/LiteShaderBackground').then(m => ({ default: m.LiteShaderBackground })));

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/habits', icon: ListTodo, label: 'Habits' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

/* ── Legal Modal ───────────────────────────────────────── */
function LegalModal({ isOpen, onClose, title, content }: { isOpen: boolean; onClose: () => void; title: string; content: React.ReactNode }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border border-white/10 p-6 md:p-8 text-left shadow-2xl relative"
            style={{ background: '#0a0a18' }}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
              <h3 className="text-xl font-extrabold text-white">{title}</h3>
              <button onClick={onClose} className="text-white/40 hover:text-white text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors font-bold">Close</button>
            </div>
            <div className="text-white/70 space-y-4 text-sm leading-relaxed font-normal">{content}</div>
            <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-slate-950 font-bold text-xs transition-transform hover:scale-105" style={{ background: 'var(--accent, #00ed64)' }}>I Understand</button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

const PRIVACY_CONTENT = (
  <>
    <p className="font-bold text-white mb-2">Last updated: June 1, 2026</p>
    <p>At Habitry, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our gamified habit tracking application.</p>
    <h4 className="text-white font-extrabold text-base mt-6">1. Information We Collect</h4>
    <p>To provide a personalized habit tracking experience, we collect your profile details (such as username, email address) and your habit tracking metrics (including streak logs, completions, and schedule configurations).</p>
    <h4 className="text-white font-extrabold text-base mt-6">2. How We Use Information</h4>
    <p>We use your data strictly to manage your account, compute daily/weekly streaks, deliver email alerts (if enabled), and provide performance charts. We never sell or share your personal details with third-party advertising services.</p>
    <h4 className="text-white font-extrabold text-base mt-6">3. Data Storage &amp; Security</h4>
    <p>Your passwords are encrypted using state-of-the-art hashing algorithms. All databases are securely hosted locally or on Vercel infrastructure, ensuring your private streak records remain confidential and secure.</p>
  </>
);

const TERMS_CONTENT = (
  <>
    <p className="font-bold text-white mb-2">Last updated: June 1, 2026</p>
    <p>By creating an account on Habitry, you agree to comply with and be bound by the following Terms of Service. Please read these terms carefully before accessing our app.</p>
    <h4 className="text-white font-extrabold text-base mt-6">1. Acceptance of Terms</h4>
    <p>By registering or using Habitry, you confirm your acceptance of these Terms of Service. If you do not agree to these terms, you must refrain from using the website and its related services.</p>
    <h4 className="text-white font-extrabold text-base mt-6">2. User Accounts &amp; Responsibilities</h4>
    <p>You are responsible for maintaining the confidentiality of your credentials. You agree to notify us immediately of any unauthorized use of your account. We are not liable for any losses caused by unauthorized access.</p>
    <h4 className="text-white font-extrabold text-base mt-6">3. Acceptable Use</h4>
    <p>You agree to use Habitry solely for legal and productive purposes. You must not attempt to breach security measures, disrupt backend database integrity, or run automated scripts to spam registration routes.</p>
  </>
);

export function AppLayout() {
  const { user, logout, accentColor } = useApp();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <NavLink to="/dashboard" className={`flex items-center gap-3 px-4 py-5 hover:opacity-80 transition-opacity ${collapsed ? 'justify-center' : ''}`}>
        <RhythmLogoMark size={36} />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="font-extrabold overflow-hidden whitespace-nowrap logo-text"
              style={{
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: '1.1rem',
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Habitry
            </motion.span>
          )}
        </AnimatePresence>
      </NavLink>

      {/* Date Badge */}
      {!collapsed && (
        <div className="mx-3 mb-4 px-3 py-2 rounded-xl" style={{ background: 'var(--accent-bg)', border: '1px solid var(--accent-glow)' }}>
          <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>{format(new Date(), 'EEEE')}</p>
          <p className="text-white/60 text-xs">{format(new Date(), 'MMMM d, yyyy')}</p>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative nav-item-interactive ${isActive ? 'text-white active' : 'text-white/50 hover:text-white/80'
              } ${collapsed ? 'justify-center' : ''}`
            }
            style={({ isActive }) => isActive ? {
              background: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
              border: `1px solid color-mix(in srgb, ${accentColor} 30%, transparent)`,
            } : { border: '1px solid transparent' }}
          >
            {({ isActive }) => (
              <>
                <Icon size={18} style={{ color: isActive ? 'var(--accent)' : 'inherit' }} className="icon-shine" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="text-sm overflow-hidden whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 rounded-lg text-xs text-white bg-gray-900 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                    style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom - User info */}
      <div className="px-2 pb-2 border-t border-white/10 mt-auto space-y-2">
        {/* User info */}
        {user && (
          <div
            className={`mt-3 flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${collapsed ? 'justify-center' : ''}`}
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-9 h-9 rounded-full flex-shrink-0 object-cover"
              onError={e => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=7c3aed&color=fff`; }}
            />
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="flex-1 overflow-hidden min-w-0"
                >
                  <p className="text-white text-xs font-medium truncate">{user.name}</p>
                  <p className="text-white/40 text-xs truncate">{user.email}</p>
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {!collapsed && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-1 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-all flex-shrink-0"
                >
                  <LogOut size={14} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden relative" style={{ background: 'var(--background)' }}>
      {/* Dynamic WebGL satin silk ribbons background */}
      <Suspense fallback={null}>
        <LiteShaderBackground />
      </Suspense>

      {/* Legal Modals */}
      <LegalModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy Policy" content={PRIVACY_CONTENT} />
      <LegalModal isOpen={termsOpen} onClose={() => setTermsOpen(false)} title="Terms of Service" content={TERMS_CONTENT} />

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 220 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="hidden md:flex flex-col relative flex-shrink-0 h-full overflow-visible bg-sidebar backdrop-blur-xl z-10"
        style={{ borderRight: '1px solid var(--border)' }}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-colors cursor-pointer"
          style={{ background: 'var(--card)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--accent)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--card)'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 md:hidden"
              style={{ background: 'rgba(0,0,0,0.7)' }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="fixed left-0 top-0 bottom-0 z-50 w-60 md:hidden bg-sidebar"
              style={{ borderRight: '1px solid var(--border)', willChange: 'transform' }}
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top bar */}
        <header
          className="flex items-center justify-between px-4 md:px-6 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
        >
          <button
            className="md:hidden p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <NotificationPanel />
            {user && (
              <ProfileDropdown
                avatar={user.avatar}
                name={user.name}
                email={user.email}
                onLogout={handleLogout}
              />
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto" id="main-content" role="main">
          <Outlet />

          {/* Footer — Privacy & Terms */}
          <footer className="mt-8 px-4 sm:px-6 md:px-8 pb-6">
            <div className="max-w-6xl mx-auto pt-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-white/25 text-xs font-medium">© 2026 Habitry. All rights reserved.</p>
              <div className="flex gap-5 text-xs text-white/30 font-medium">
                <button onClick={() => setPrivacyOpen(true)} className="hover:text-white/60 transition-colors cursor-pointer">Privacy Policy</button>
                <button onClick={() => setTermsOpen(true)} className="hover:text-white/60 transition-colors cursor-pointer">Terms of Service</button>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
