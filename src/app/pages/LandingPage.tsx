import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Zap, Flame, Calendar, BarChart3, TrendingUp, Sparkles, ArrowRight, Check } from 'lucide-react';
import { RhythmLogo } from '../components/common/RhythmLogo';
import { ElegantBackground } from '../components/landing/ElegantBackground';

const FEATURES = [
  {
    icon: Zap,
    title: 'Smart Habit Tracking',
    desc: 'Build and track daily habits with intelligent streak detection and real-time progress monitoring.',
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.1)',
    border: 'rgba(124,58,237,0.2)',
  },
  {
    icon: Flame,
    title: 'Streak Gamification',
    desc: 'Stay motivated with visual streaks and milestone tracking that reward your consistency.',
    color: '#f97316',
    bg: 'rgba(249,115,22,0.1)',
    border: 'rgba(249,115,22,0.2)',
  },
  {
    icon: Calendar,
    title: 'Interactive Calendar',
    desc: 'Visualize your journey with a full calendar view of your past completions and future goals.',
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.1)',
    border: 'rgba(6,182,212,0.2)',
  },
  {
    icon: BarChart3,
    title: 'Deep Analytics',
    desc: 'Uncover patterns with detailed charts showing daily, weekly, and monthly progress.',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.2)',
  },
  {
    icon: TrendingUp,
    title: 'Progress Heatmaps',
    desc: "GitHub-style heatmaps showing each habit's yearly completion history at a glance.",
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.2)',
  },
  {
    icon: Sparkles,
    title: 'Full Customization',
    desc: 'Personalize every habit with curated colors and a searchable icon library.',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.1)',
    border: 'rgba(236,72,153,0.2)',
  },
];
const PILLARS = [
  { icon: Check, label: 'Free Forever' },
  { icon: Check, label: 'Trackable' },
  { icon: Check, label: 'Secure' },
];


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
      {/* Elegant background animation */}
      <ElegantBackground />

      {/* Ambient glow blobs */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: '-10%',
          left: '20%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)',
          zIndex: 0,
        }}
      />
      <div
        className="fixed pointer-events-none"
        style={{
          bottom: '10%',
          right: '10%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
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
            className="text-white/50 hover:text-white text-sm font-medium transition-colors px-3 py-1.5"
          >
            Sign In
          </button>
          <motion.button
            whileHover={{ scale: 1.04, boxShadow: '0 0 24px rgba(124,58,237,0.35)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            className="px-5 py-2 rounded-full text-white text-sm font-semibold btn-interactive"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
          >
            Get Started
          </motion.button>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────── */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-20">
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
            <span
              style={{
                background: 'linear-gradient(135deg, #a78bfa, #22d3ee)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              actually last
            </span>
          </h1>

          <p
            className="text-white/50 leading-relaxed mb-10 mx-auto"
            style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', maxWidth: '560px' }}
          >
            Habitry is a personal habit tracker that combines streak motivation,
            beautiful analytics, and a distraction-free interface — so you can
            focus on becoming your best self, one day at a time.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(124,58,237,0.4)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              className="flex items-center justify-center gap-2 px-9 py-3.5 rounded-2xl text-white font-semibold btn-interactive"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
                fontSize: '1rem',
              }}
            >
              Start Tracking Free
              <ArrowRight size={18} />
            </motion.button>
          </div>

          {/* Trust pillars */}
          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-white/35">
            {PILLARS.map((p) => (
              <span key={p.label} className="flex items-center gap-1.5">
                <p.icon size={13} className="text-emerald-400" />
                {p.label}
              </span>
            ))}
          </div>
        </motion.div>

      </section>

      {/* ── DIVIDER ────────────────────────────── */}
      <div
        className="relative z-10 max-w-5xl mx-auto px-6"
        style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.3), rgba(6,182,212,0.2), transparent)' }}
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
            <p className="text-white/40 max-w-md mx-auto" style={{ fontSize: '1rem' }}>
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
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 icon-shine"
                  style={{ background: feat.bg, border: `1px solid ${feat.border}` }}
                >
                  <feat.icon size={20} style={{ color: feat.color }} />
                </div>
                <h3 className="text-white font-semibold mb-2" style={{ fontSize: '0.95rem' }}>
                  {feat.title}
                </h3>
                <p className="text-white/40 text-sm leading-relaxed">{feat.desc}</p>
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
            <p className="text-white/40 text-sm max-w-sm leading-relaxed">
              Habitry is your personal companion for building lasting habits, tracking streaks, and unlocking your full potential.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-white/40">
              <li><a href="#" className="hover:text-violet-400 transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-violet-400 transition-colors">Changelog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <ul className="space-y-2 text-sm text-white/40">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Twitter</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Discord</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">© 2026 Rhythm. Building consistency, one day at a time.</p>
          <div className="flex gap-4 text-white/30 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
