import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Flame, Calendar, BarChart3, TrendingUp, Sparkles, ArrowRight, Check, Shield, Globe } from 'lucide-react';
import { RhythmLogo } from '../components/common/RhythmLogo';
import { ElegantBackground } from '../components/landing/ElegantBackground';
import { LiteShaderBackground } from '../components/landing/LiteShaderBackground';

const FEATURES = [
  {
    icon: Zap,
    title: 'Smart Habit Tracking',
    desc: 'Build and track daily habits with intelligent streak detection and real-time progress monitoring.',
    color: '#7b3ff2',
    bg: 'rgba(123, 63, 242, 0.12)',
    border: 'rgba(123, 63, 242, 0.25)',
  },
  {
    icon: Flame,
    title: 'Streak Gamification',
    desc: 'Stay motivated with visual streaks and milestone tracking that reward your consistency.',
    color: '#fa6e39',
    bg: 'rgba(250, 110, 57, 0.12)',
    border: 'rgba(250, 110, 57, 0.25)',
  },
  {
    icon: Calendar,
    title: 'Interactive Calendar',
    desc: 'Visualize your journey with a full calendar view of your past completions and future goals.',
    color: '#3d4f9f',
    bg: 'rgba(61, 79, 159, 0.12)',
    border: 'rgba(61, 79, 159, 0.25)',
  },
  {
    icon: BarChart3,
    title: 'Deep Analytics',
    desc: 'Uncover patterns with detailed charts showing daily, weekly, and monthly progress.',
    color: '#00ed64',
    bg: 'rgba(0, 237, 100, 0.12)',
    border: 'rgba(0, 237, 100, 0.25)',
  },
  {
    icon: TrendingUp,
    title: 'Progress Heatmaps',
    desc: "GitHub-style heatmaps showing each habit's yearly completion history at a glance.",
    color: '#00a35c',
    bg: 'rgba(0, 163, 92, 0.12)',
    border: 'rgba(0, 163, 92, 0.25)',
  },
  {
    icon: Sparkles,
    title: 'Full Customization',
    desc: 'Personalize every habit with curated colors and a searchable icon library.',
    color: '#f06bb8',
    bg: 'rgba(240, 107, 184, 0.12)',
    border: 'rgba(240, 107, 184, 0.25)',
  },
];

const PILLARS = [
  { icon: Check, label: 'Free Forever' },
  { icon: Shield, label: 'Secure & Private' },
  { icon: Globe, label: 'Use Anywhere' },
];

/* ── Legal Modal Component ───────────────────────────── */
function LegalModal({ isOpen, onClose, title, content }: { isOpen: boolean, onClose: () => void, title: string, content: React.ReactNode }) {
  // Close on Escape key (WCAG 2.1 — keyboard accessible)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onKeyDown={handleKeyDown}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border border-white/10 p-6 md:p-8 text-left shadow-2xl relative"
            style={{ background: '#0a0a18' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
              <h3 className="text-xl font-extrabold text-white" id="modal-title">{title}</h3>
              <button 
                onClick={onClose}
                className="text-white/40 hover:text-white text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors font-bold"
                aria-label={`Close ${title}`}
              >
                Close
              </button>
            </div>
            <div className="text-white/70 space-y-4 text-sm leading-relaxed font-normal">
              {content}
            </div>
            <div className="mt-8 pt-4 border-t border-white/5 flex justify-end">
              <button 
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-slate-950 font-bold text-xs transition-transform hover:scale-105"
                style={{ background: '#00ed64' }}
              >
                I Understand
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Interactive Dashboard Mockup ────────────────────── */
function DashboardMockup() {
  const navigate = useNavigate();
  const accentColor = '#00ed64'; // Fixed to Neon Emerald for the Landing Page

  // Simulated habits list with toggles
  const [habits, setHabits] = useState([
    { id: 1, name: 'Morning Meditation', color: '#7b3ff2', streak: 12, done: true },
    { id: 2, name: 'Read 30 Minutes', color: '#3d4f9f', streak: 8, done: true },
    { id: 3, name: 'Workout Session', color: accentColor, streak: 5, done: false },
    { id: 4, name: 'Drink 2L Water', color: '#fa6e39', streak: 3, done: false },
  ]);

  // Compute metrics from state
  const completedCount = habits.filter(h => h.done).length;
  const progressPercent = Math.round((completedCount / habits.length) * 100);
  const totalStreaks = habits.reduce((acc, curr) => acc + (curr.done ? curr.streak + 1 : curr.streak), 0);

  const stats = [
    { label: "Today's Progress", value: `${progressPercent}%`, color: accentColor, ring: progressPercent },
    { label: 'Total Streaks', value: `${totalStreaks} 🔥`, color: '#fa6e39' },
    { label: 'Longest Streak', value: '14 days', color: '#f06bb8' },
    { label: 'Active Habits', value: '4 habits', color: '#3d4f9f' },
  ];

  const weekBars = [65, 80, 50, 95, 75, 85, progressPercent];
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleHabit = (id: number) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        return { ...h, done: !h.done };
      }
      return h;
    }));
  };

  return (
    <div 
      className="hero-mockup w-full max-w-5xl mx-auto border border-white/10 hover:shadow-[0_0_60px_rgba(0,237,100,0.22)] transition-all duration-500 group/dashboard overflow-hidden" 
      style={{ perspective: '1200px' }}
    >
      <motion.div
        initial={{ opacity: 0, rotateX: 6, y: 35 }}
        animate={{ opacity: 1, rotateX: 0, y: 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Mockup Title bar */}
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0, 30, 43, 0.9)' }}>
          <div className="flex gap-2">
            <div className="w-3.5 h-3.5 rounded-full bg-[#ff5f57]" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#febc2e]" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex-1 text-center pr-8">
            <span className="text-xs text-white/50 font-mono tracking-wide">
              habitry.app/dashboard
              <span className="ml-2 px-2 py-0.5 rounded bg-white/5 text-[10px] text-white/70 animate-pulse font-sans">Interactive Live Preview</span>
            </span>
          </div>
        </div>

        {/* Mockup Top Header Navbar (Logo Complete and Perfect) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5" style={{ background: 'rgba(0, 16, 26, 0.6)' }}>
          <div className="flex items-center gap-2.5">
            <div className="logo-interactive icon-shine inline-flex rounded-lg overflow-hidden" style={{ width: 28, height: 28 }}>
              <img
                src="/habitry-logo.png"
                alt="Habitry Logo"
                width={28}
                height={28}
                style={{ borderRadius: 28 * 0.22, objectFit: 'cover', flexShrink: 0 }}
              />
            </div>
            <span
              className="logo-text font-black text-sm select-none"
              style={{
                background: 'linear-gradient(135deg, #00ed64, #00684a)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em',
              }}
            >
              Habitry
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-bold text-white/70">Alex Rivera</span>
            <div className="w-7 h-7 rounded-full bg-[#7b3ff2] flex items-center justify-center text-[10px] font-black text-white border border-white/10">AR</div>
          </div>
        </div>

        <div className="flex min-h-[460px] flex-col">
          {/* Main content viewport */}
          <div className="flex-1 p-6 md:p-8 min-w-0 bg-slate-950/40 backdrop-blur-sm flex flex-col justify-between">
            {/* Top Metric Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map(s => (
                <div 
                  key={s.label} 
                  className="p-4 rounded-xl border border-white/5" 
                  style={{ background: 'rgba(255,255,255,0.02)' }}
                >
                  <p className="text-xs text-white/50 mb-1 font-semibold tracking-wide uppercase">{s.label}</p>
                  <p className="text-lg font-black text-white transition-colors">{s.value}</p>
                  <div className="mt-2 h-1 rounded-full overflow-hidden bg-white/5">
                    <motion.div 
                      className="h-full rounded-full"
                      style={{ 
                        background: s.color,
                        width: s.ring !== undefined ? `${s.ring}%` : '100%'
                      }}
                      animate={{ width: s.ring !== undefined ? `${s.ring}%` : '100%' }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Sidebar-free Side-by-Side Habit deck and charts */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* Today's Habits card deck */}
              <div className="lg:col-span-3 space-y-3">
                <div className="flex justify-between items-center mb-1">
                  <p className="text-xs text-white/60 font-bold uppercase tracking-wider">Today's Habits (Click to Toggle Completion!)</p>
                  <span className="text-xs font-bold text-emerald-400">{progressPercent}% Complete</span>
                </div>
                
                {habits.map(h => (
                  <div 
                    key={h.name} 
                    onClick={() => toggleHabit(h.id)}
                    className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:bg-white/5" 
                    style={{ 
                      background: 'rgba(255,255,255,0.015)', 
                      border: `1px solid ${h.done ? h.color + '45' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${h.color}15` }}>
                      <div className="w-3.5 h-3.5 rounded-full" style={{ background: h.color, boxShadow: `0 0 10px ${h.color}` }} />
                    </div>
                    <span className={`text-sm font-bold flex-1 truncate ${h.done ? 'line-through text-white/40' : 'text-white'}`}>{h.name}</span>
                    <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-full">{h.streak}d 🔥</span>
                    
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200" 
                      style={{ 
                        background: h.done ? h.color : 'rgba(255,255,255,0.03)', 
                        border: `2px solid ${h.done ? h.color : 'rgba(255,255,255,0.2)'}` 
                      }}
                    >
                      {h.done && <Check size={12} className="text-slate-950" strokeWidth={4} />}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart preview card */}
              <div className="lg:col-span-2 p-5 rounded-xl border border-white/5" style={{ background: 'rgba(255,255,255,0.015)' }}>
                <p className="text-xs text-white/60 font-bold uppercase tracking-wider mb-4">Weekly Performance</p>
                <div className="flex items-end justify-between gap-3 h-48 pt-4">
                  {weekBars.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 group/bar">
                      <div className="w-full relative rounded-t-lg overflow-hidden flex items-end bg-white/5" style={{ height: 130 }}>
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${val}%` }}
                          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
                          className="w-full rounded-t-lg transition-all duration-200 group-hover/bar:brightness-125"
                          style={{
                            background: `linear-gradient(to top, rgba(0, 237, 100, 0.15), ${i === 6 ? accentColor : '#3d4f9f'})`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-white/40 font-bold font-mono">{weekDays[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Action footer */}
            <div className="mt-8 pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-white/5">
              <span className="text-[11px] text-white/40">Tested and structured locally with zero trackers.</span>
              <button 
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg border border-white/15 hover:bg-white/5 transition-colors"
              >
                Launch Fully Featured Dashboard <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  
  // Hardcoded to Neon Emerald for the entire landing page
  const accentColor = '#00ed64';
  const accentGlow = 'rgba(0, 237, 100, 0.25)';

  // Legal Modal Toggle States
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);

  // Smooth scroll helper for features section
  const handleScrollToFeatures = (e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.getElementById('features');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const PRIVACY_CONTENT = (
    <>
      <p className="font-bold text-white mb-2">Last updated: June 1, 2026</p>
      <p>At Habitry, we are committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our gamified habit tracking application.</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">1. Information We Collect</h4>
      <p>To provide a personalized habit tracking experience, we collect your profile details (such as username, email address) and your habit tracking metrics (including streak logs, completions, and schedule configurations).</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">2. How We Use Information</h4>
      <p>We use your data strictly to manage your account, compute daily/weekly streaks, deliver email alerts (if enabled), and provide performance charts. We never sell or share your personal details with third-party advertising services.</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">3. Data Storage & Security</h4>
      <p>Your passwords are encrypted using state-of-the-art hashing algorithms. All databases are securely hosted locally or on Vercel infrastructure, ensuring your private streak records remain confidential and secure.</p>
    </>
  );

  const TERMS_CONTENT = (
    <>
      <p className="font-bold text-white mb-2">Last updated: June 1, 2026</p>
      <p>By creating an account on Habitry, you agree to comply with and be bound by the following Terms of Service. Please read these terms carefully before accessing our app.</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">1. Acceptance of Terms</h4>
      <p>By registering or using Habitry, you confirm your acceptance of these Terms of Service. If you do not agree to these terms, you must refrain from using the website and its related services.</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">2. User Accounts & Responsibilities</h4>
      <p>You are responsible for maintaining the confidentiality of your credentials. You agree to notify us immediately of any unauthorized use of your account. We are not liable for any losses caused by unauthorized access.</p>
      
      <h4 className="text-white font-extrabold text-base mt-6">3. Acceptable Use</h4>
      <p>You agree to use Habitry solely for legal and productive purposes. You must not attempt to breach security measures, disrupt backend database integrity, or run automated scripts to spam registration routes.</p>
    </>
  );

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: 'linear-gradient(160deg, #0d0d1a 0%, #0a0a17 50%, #08080f 100%)',
        color: '#f1f5f9',
      }}
    >
      {/* Skip to content link (WCAG 2.1 — keyboard navigation) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#00ed64] focus:text-slate-950 focus:font-bold focus:text-sm"
      >
        Skip to main content
      </a>
      {/* ── Lite WebGL Shader — base layer */}
      <LiteShaderBackground />

      {/* ── Soft ambient glow overlay (on top of shader) */}
      <ElegantBackground />

      {/* Ambient glow blobs */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: '-10%',
          left: '20%',
          width: '600px',
          height: '600px',
          background: `radial-gradient(circle, rgba(0, 237, 100, 0.12) 0%, transparent 70%)`,
          zIndex: 0,
        }}
      />
      <div
        className="fixed pointer-events-none"
        style={{
          bottom: '10%',
          right: '10%',
          width: '500px',
          height: '500px',
          background: `radial-gradient(circle, rgba(0, 237, 100, 0.08) 0%, transparent 70%)`,
          zIndex: 0,
        }}
      />

      {/* Legal Modals */}
      <LegalModal isOpen={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Privacy Policy" content={PRIVACY_CONTENT} />
      <LegalModal isOpen={termsOpen} onClose={() => setTermsOpen(false)} title="Terms of Service" content={TERMS_CONTENT} />
      <LegalModal isOpen={changelogOpen} onClose={() => setChangelogOpen(false)} title="Changelog" content={
        <>
          <div className="flex items-center gap-2 mb-4">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: 'rgba(0,237,100,0.15)', color: '#00ed64' }}>Latest</span>
            <span className="text-white/40 text-xs">June 2026</span>
          </div>

          <div className="space-y-6">
            <div className="p-4 rounded-xl" style={{ background: 'rgba(0,237,100,0.06)', border: '1px solid rgba(0,237,100,0.15)' }}>
              <h4 className="text-white font-bold text-sm mb-2">v2.4 — Backfill & Polish</h4>
              <ul className="space-y-1.5 text-xs text-white/60">
                <li>• Yesterday's habit backfill — mark missed habits from the previous day</li>
                <li>• Mobile responsive grid fixes across all pages</li>
                <li>• Privacy & Terms footer on every app page</li>
                <li>• Tutorial now shows Habitry logo on welcome screen</li>
                <li>• Removed test email button from digest settings</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl" style={{ background: 'rgba(124,58,237,0.06)', border: '1px solid rgba(124,58,237,0.15)' }}>
              <h4 className="text-white font-bold text-sm mb-2">v2.3 — Email Digest & Notifications</h4>
              <ul className="space-y-1.5 text-xs text-white/60">
                <li>• Weekly email digest with habit stats and completion rates</li>
                <li>• Password reset flow with secure email links</li>
                <li>• Configurable digest frequency (daily/weekly)</li>
                <li>• In-app notification panel with real-time alerts</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl" style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)' }}>
              <h4 className="text-white font-bold text-sm mb-2">v2.2 — Analytics & Heatmaps</h4>
              <ul className="space-y-1.5 text-xs text-white/60">
                <li>• GitHub-style activity heatmap for yearly overview</li>
                <li>• Deep analytics with completion charts and trend lines</li>
                <li>• Per-habit detail pages with streak history</li>
                <li>• Customizable accent color themes</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl" style={{ background: 'rgba(250,110,57,0.06)', border: '1px solid rgba(250,110,57,0.15)' }}>
              <h4 className="text-white font-bold text-sm mb-2">v2.1 — Core Experience</h4>
              <ul className="space-y-1.5 text-xs text-white/60">
                <li>• Interactive calendar view with day-by-day habit tracking</li>
                <li>• Streak gamification with longest streak tracking</li>
                <li>• Category-based habit organization (Health, Mind, Work, etc.)</li>
                <li>• Dark mode premium UI with WebGL shader background</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h4 className="text-white font-bold text-sm mb-2">v2.0 — Launch</h4>
              <ul className="space-y-1.5 text-xs text-white/60">
                <li>• Full-stack habit tracker with FastAPI backend</li>
                <li>• User authentication with JWT tokens</li>
                <li>• Google OAuth sign-in support</li>
                <li>• Create, edit, delete habits with custom icons & colors</li>
                <li>• Daily/weekly scheduling with smart reminders</li>
              </ul>
            </div>
          </div>
        </>
      } />

      {/* ── NAV ────────────────────────────────── */}
      <nav
        className="relative z-10 flex items-center justify-between px-6 md:px-16 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        aria-label="Main navigation"
      >
        <div className="flex items-center gap-2.5">
          <div className="logo-interactive icon-shine inline-flex rounded-xl overflow-hidden" style={{ width: 36, height: 36 }}>
            <img
              src="/habitry-logo.png"
              alt="Habitry Logo"
              width={36}
              height={36}
              style={{ borderRadius: 36 * 0.22, objectFit: 'cover', flexShrink: 0 }}
            />
          </div>
          <span
            className="logo-text font-black"
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              background: 'linear-gradient(135deg, #00ed64, #00684a)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.02em',
            }}
          >
            Habitry
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="text-white/70 hover:text-white text-sm font-semibold transition-colors px-3 py-1.5"
          >
            Sign In
          </button>
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: `0 0 24px ${accentGlow}` }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            className="px-5 py-2 rounded-full text-white text-sm font-bold btn-interactive"
            style={{ background: `linear-gradient(135deg, ${accentColor}, #00684a)` }}
          >
            Get Started
          </motion.button>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────── */}
      <section id="main-content" className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-12" aria-label="Hero">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto">

          <h1
            className="font-black leading-tight mb-8"
            style={{
              fontSize: 'clamp(2.5rem, 6.5vw, 5rem)',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              letterSpacing: '-0.04em',
              lineHeight: 1.1,
            }}>
              
            <span className="bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
              Build habits that
            </span>
            <br />
            <span 
              className="text-gradient inline-block mt-2 relative filter drop-shadow-[0_2px_15px_rgba(0,237,100,0.35)] font-black text-transparent"
              style={{
                background: 'linear-gradient(135deg, #00ed64, #00a35c)',
                WebkitBackgroundClip: 'text',
              }}
            >
              actually last
            </span>
          </h1>

          <p
            className="text-white/60 leading-relaxed mb-12 mx-auto"
            style={{ fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', maxWidth: '600px' }}
          >
            Habitry is a personal habit tracker that combines streak motivation,
            beautiful analytics, and a distraction-free interface — so you can
            focus on becoming your best self, one day at a time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: `0 0 40px ${accentGlow}` }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              className="flex items-center justify-center gap-2 px-9 py-4 rounded-2xl text-white font-bold btn-interactive shadow-xl"
              style={{
                background: `linear-gradient(135deg, ${accentColor}, #00684a)`,
                fontSize: '1.05rem',
              }}
            >
              Start Tracking Free
              <ArrowRight size={18} />
            </motion.button>
          </div>

          {/* Trust pillars */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/50">
            {PILLARS.map((p) => (
              <span key={p.label} className="flex items-center gap-2 font-semibold">
                <p.icon size={15} style={{ color: accentColor }} />
                {p.label}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── DASHBOARD PREVIEW ──────────────────── */}
      <section className="relative z-10 px-6 pb-24 pt-4">
        <DashboardMockup />
      </section>

      {/* ── DIVIDER ────────────────────────────── */}
      <div
        className="relative z-10 max-w-5xl mx-auto px-6"
        style={{ height: '1.5px', background: `linear-gradient(90deg, transparent, ${accentGlow}, color-mix(in srgb, ${accentColor} 25%, transparent), transparent)` }}
      />

      {/* ── FEATURES ───────────────────────────── */}
      <section id="features" className="relative z-10 py-28 px-6" aria-label="Features">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2
              className="font-extrabold text-white mb-4"
              style={{
                fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              Everything you need to thrive
            </h2>
            <p className="text-white/50 max-w-md mx-auto" style={{ fontSize: '1.05rem' }}>
              Powerful, focused tools designed to help you build lasting consistency.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                onMouseMove={(e) => {
                  if (window.matchMedia('(pointer: coarse)').matches) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
                  e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
                }}
                className="p-8 rounded-2xl card-interactive"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 icon-shine"
                  style={{ 
                    background: feat.bg, 
                    border: `1px solid ${feat.border}` 
                  }}
                >
                  <feat.icon size={22} style={{ color: feat.color }} />
                </div>
                <h3 className="text-white font-extrabold mb-3" style={{ fontSize: '1.1rem' }}>
                  {feat.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────── */}
      <footer className="relative z-10 pt-20 pb-10 px-6 border-t border-white/5 bg-black/20 backdrop-blur-md" role="contentinfo">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="logo-interactive icon-shine inline-flex rounded-xl overflow-hidden" style={{ width: 32, height: 32 }}>
                <img
                  src="/habitry-logo.png"
                  alt="Habitry Logo"
                  width={32}
                  height={32}
                  style={{ borderRadius: 32 * 0.22, objectFit: 'cover', flexShrink: 0 }}
                />
              </div>
              <span
                className="logo-text font-black"
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  background: 'linear-gradient(135deg, #00ed64, #00684a)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.02em',
                }}
              >
                Habitry
              </span>
            </div>
            <p className="text-white/50 text-sm max-w-sm leading-relaxed">
              Habitry is your personal companion for building lasting habits, tracking streaks, and unlocking your full potential.
            </p>
          </div>
          <div>
            <h4 className="text-white font-extrabold mb-5 uppercase tracking-wider text-xs text-white/80">Product</h4>
            <ul className="space-y-3 text-sm text-white/55 font-semibold">
              <li>
                <a 
                  href="#features" 
                  onClick={handleScrollToFeatures} 
                  className="hover:text-[var(--accent)] transition-colors"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  onClick={() => setChangelogOpen(true)}
                  className="hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  Changelog
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-extrabold mb-5 uppercase tracking-wider text-xs text-white/80">Connect</h4>
            <ul className="space-y-3 text-sm text-white/55 font-semibold">
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors" aria-label="Follow us on Twitter">Twitter</a></li>
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors" aria-label="Join our Discord">Discord</a></li>
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors" aria-label="Get support">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-10 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-white/40 text-sm font-semibold">© 2026 Habitry. Building consistency, one day at a time.</p>
          <div className="flex gap-6 text-white/40 text-sm font-semibold">
            <button 
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button 
              onClick={() => setTermsOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
