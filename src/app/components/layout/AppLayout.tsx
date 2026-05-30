import { useState } from 'react';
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
import { LiteShaderBackground } from '../landing/LiteShaderBackground';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/habits', icon: ListTodo, label: 'Habits' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function AppLayout() {
  const { user, logout, accentColor } = useApp();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
      <nav className="flex-1 px-2 space-y-1">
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
      <LiteShaderBackground />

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
              className="fixed inset-0 z-40 md:hidden"
              style={{ background: 'rgba(0,0,0,0.6)' }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-60 md:hidden bg-sidebar backdrop-blur-xl"
              style={{ borderRight: '1px solid var(--border)' }}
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
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
