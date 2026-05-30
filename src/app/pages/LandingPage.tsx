import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Zap, Flame, Calendar, BarChart3, TrendingUp, Sparkles, ArrowRight, Check, Target, CheckCircle2, Star, Shield, Globe } from 'lucide-react';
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
    color: '#00684a',
    bg: 'rgba(0, 104, 74, 0.12)',
    border: 'rgba(0, 104, 74, 0.25)',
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

/* ── Inline Dashboard Preview Mockup ──────────────────── */
/* ── Inline Dashboard Preview Mockup ──────────────────── */
function DashboardMockup() {
  const navigate = useNavigate();
  const stats = [
    { label: "Today's Progress", value: '85%', color: '#7b3ff2' },
    { label: 'Total Streaks', value: '24', color: '#fa6e39' },
    { label: 'Longest Streak', value: '14', color: '#f06bb8' },
    { label: 'Active Habits', value: '6', color: '#00ed64' },
  ];

  const habits = [
    { name: 'Morning Meditation', color: '#7b3ff2', streak: 12, done: true },
    { name: 'Read 30 Minutes', color: '#3d4f9f', streak: 8, done: true },
    { name: 'Workout', color: '#00ed64', streak: 5, done: false },
    { name: 'Drink 2L Water', color: '#fa6e39', streak: 3, done: false },
  ];

  const weekBars = [65, 80, 45, 90, 70, 85, 100];
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div 
      onClick={() => navigate('/login')}
      className="hero-mockup w-full max-w-4xl mx-auto cursor-pointer hover:shadow-[0_0_50px_rgba(0,237,100,0.18)] hover:scale-[1.01] hover:border-emerald-500/30 transition-all duration-500 group/dashboard" 
      style={{ perspective: '1200px' }}
    >
      <motion.div
        initial={{ opacity: 0, rotateX: 8, y: 40 }}
        animate={{ opacity: 1, rotateX: 2, y: 0 }}
        transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Title bar */}
        <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex-1 text-center">
            <span className="text-[10px] text-white/35 font-mono group-hover/dashboard:text-emerald-400/80 transition-colors">habitry.app/dashboard (Click to interact)</span>
          </div>
        </div>

        <div className="flex">
          {/* Mini Sidebar */}
          <div className="w-12 flex-shrink-0 py-4 flex flex-col items-center gap-3" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center hover:scale-110 transition-transform" style={{ background: 'rgba(0,237,100,0.2)' }}>
              <img src="/habitry-logo.png" alt="" className="w-5 h-5 rounded" />
            </div>
            {[Target, Zap, Calendar, BarChart3].map((Icon, i) => (
              <div key={i} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-115 hover:bg-white/5" style={{ background: i === 0 ? 'rgba(0,237,100,0.15)' : 'transparent' }}>
                <Icon size={13} style={{ color: i === 0 ? '#00ed64' : 'rgba(255,255,255,0.35)' }} className="transition-colors group-hover/dashboard:text-emerald-300/90" />
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 p-4 min-w-0">
            {/* Stats row */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {stats.map(s => (
                <div key={s.label} className="p-2.5 rounded-lg transition-all duration-300 hover:scale-105 hover:bg-white/5 hover:border-[var(--accent)]" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-[8px] text-white/50 mb-0.5">{s.label}</p>
                  <p className="text-sm font-bold text-white group-hover/dashboard:text-emerald-300 transition-colors">{s.value}</p>
                  <div className="mt-1 h-0.5 rounded-full" style={{ background: `linear-gradient(90deg, ${s.color}80, transparent)` }} />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-3">
              {/* Habits list */}
              <div className="col-span-3 space-y-1.5">
                <p className="text-[9px] text-white/60 font-semibold mb-1.5">TODAY'S HABITS</p>
                {habits.map(h => (
                  <div 
                    key={h.name} 
                    className="flex items-center gap-2 p-2 rounded-lg transition-all duration-200 hover:scale-[1.02] hover:bg-white/5 card-interactive" 
                    style={{ 
                      background: 'rgba(255,255,255,0.025)', 
                      border: `1px solid ${h.done ? h.color + '40' : 'rgba(255,255,255,0.08)'}`,
                      ['--habit-accent-color' as any]: h.color,
                    }}
                  >
                    <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0" style={{ background: `${h.color}20` }}>
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: h.color }} />
                    </div>
                    <span className="text-[10px] text-white/90 flex-1 truncate">{h.name}</span>
                    <span className="text-[8px] text-white/50">{h.streak}d 🔥</span>
                    <div className="w-4 h-4 rounded-full flex items-center justify-center transition-transform hover:scale-110" style={{ background: h.done ? h.color : 'rgba(255,255,255,0.06)', border: `1.5px solid ${h.done ? h.color : 'rgba(255,255,255,0.25)'}` }}>
                      {h.done && <Check size={8} className="text-white" strokeWidth={3} />}
                    </div>
                  </div>
                ))}
              </div>

              {/* Weekly chart */}
              <div className="col-span-2 p-2.5 rounded-lg transition-all duration-300 hover:scale-[1.02] hover:bg-white/5" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="text-[9px] text-white/60 font-semibold mb-2">WEEKLY PROGRESS</p>
                <div className="flex items-end justify-between gap-1" style={{ height: 60 }}>
                  {weekBars.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group/bar">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${val * 0.5}px` }}
                        transition={{ duration: 0.8, delay: 0.6 + i * 0.08 }}
                        className="w-full rounded-t transition-all duration-200 group-hover/bar:brightness-125"
                        style={{
                          background: `linear-gradient(to top, rgba(0,237,100,0.5), #00ed64)`,
                          minWidth: 6,
                        }}
                      />
                      <span className="text-[7px] text-white/40">{weekDays[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}


export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: 'linear-gradient(160deg, #0d0d1a 0%, #0a0a17 50%, #08080f 100%)',
        color: '#f1f5f9',
      }}
    >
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
          background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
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
          background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)',
          zIndex: 0,
        }}
      />
      <div
        className="fixed pointer-events-none"
        style={{
          top: '40%',
          left: '60%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 70%)',
          zIndex: 0,
        }}
      />

      {/* ── NAV ────────────────────────────────── */}
      <nav
        className="relative z-10 flex items-center justify-between px-6 md:px-16 py-5"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <RhythmLogo size={36} showText textSize="1.25rem" />

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="text-white/60 hover:text-white text-sm font-medium transition-colors px-3 py-1.5"
          >
            Sign In
          </button>
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: '0 0 24px var(--accent-glow)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            className="px-5 py-2 rounded-full text-white text-sm font-semibold btn-interactive"
            style={{ background: 'linear-gradient(135deg, var(--accent, #00ed64), var(--brand-green-dark, #00684a))' }}
          >
            Get Started
          </motion.button>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-20 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto"
        >

          <h1
            className="font-extrabold leading-tight mb-6"
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.25rem)',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              letterSpacing: '-0.03em',
            }}
          >
            Build habits that{' '}
            <span className="text-gradient">
              actually last
            </span>
          </h1>

          <p
            className="text-white/55 leading-relaxed mb-10 mx-auto"
            style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', maxWidth: '560px' }}
          >
            Habitry is a personal habit tracker that combines streak motivation,
            beautiful analytics, and a distraction-free interface — so you can
            focus on becoming your best self, one day at a time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: '0 0 40px var(--accent-glow)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              className="flex items-center justify-center gap-2 px-9 py-3.5 rounded-2xl text-white font-semibold btn-interactive"
              style={{
                background: 'linear-gradient(135deg, var(--accent, #00ed64), var(--brand-green-dark, #00684a))',
                fontSize: '1rem',
              }}
            >
              Start Tracking Free
              <ArrowRight size={18} />
            </motion.button>
          </div>

          {/* Trust pillars */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
            {PILLARS.map((p) => (
              <span key={p.label} className="flex items-center gap-1.5">
                <p.icon size={14} className="text-emerald-400" />
                {p.label}
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── DASHBOARD PREVIEW ──────────────────── */}
      <section className="relative z-10 px-6 pb-20 pt-8">
        <DashboardMockup />
      </section>

      {/* ── DIVIDER ────────────────────────────── */}
      <div
        className="relative z-10 max-w-5xl mx-auto px-6"
        style={{ height: '1px', background: 'linear-gradient(90deg, transparent, var(--accent-glow), rgba(0,104,74,0.35), transparent)' }}
      />

      {/* ── FEATURES ───────────────────────────── */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2
              className="font-bold text-white mb-4"
              style={{
                fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              Everything you need to thrive
            </h2>
            <p className="text-white/45 max-w-md mx-auto" style={{ fontSize: '1rem' }}>
              Powerful, focused tools designed to help you build lasting consistency.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
                  e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
                }}
                className="p-6 rounded-2xl card-interactive"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 icon-shine"
                  style={{ background: feat.bg, border: `1px solid ${feat.border}` }}
                >
                  <feat.icon size={22} style={{ color: feat.color }} />
                </div>
                <h3 className="text-white font-semibold mb-2" style={{ fontSize: '1rem' }}>
                  {feat.title}
                </h3>
                <p className="text-white/45 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* ── FOOTER ─────────────────────────────── */}
      <footer className="relative z-10 pt-16 pb-8 px-6 border-t border-white/5 bg-black/20 backdrop-blur-md">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2">
            <RhythmLogo size={32} showText textSize="1.2rem" className="mb-4" />
            <p className="text-white/45 text-sm max-w-sm leading-relaxed">
              Habitry is your personal companion for building lasting habits, tracking streaks, and unlocking your full potential.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-white/45">
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors">Changelog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <ul className="space-y-2 text-sm text-white/45">
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors">Twitter</a></li>
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors">Discord</a></li>
              <li><a href="#" className="hover:text-[var(--accent)] transition-colors">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/35 text-sm">© 2026 Habitry. Building consistency, one day at a time.</p>
          <div className="flex gap-4 text-white/35 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
