import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, LayoutDashboard, ListTodo, Calendar, BarChart3,
  Plus, CheckCircle2, Flame, TrendingUp, ChevronRight, ChevronLeft,
  Sparkles, Bell, Target, ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RhythmLogoMark } from './RhythmLogo';

interface TutorialStep {
  id: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  content: React.ReactNode;
  customIcon?: React.ReactNode;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    icon: Sparkles,
    iconColor: '#00ed64',
    iconBg: 'rgba(0,237,100,0.12)',
    title: 'Welcome to Habitry! 🎉',
    customIcon: <RhythmLogoMark size={42} />,
    subtitle: "Your personal habit tracker",
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          Habitry helps you build <span className="text-violet-300 font-medium">lasting habits</span> through 
          streak tracking, beautiful analytics, and smart reminders.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Flame, label: 'Track Streaks', color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
            { icon: BarChart3, label: 'View Analytics', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
            { icon: Calendar, label: 'Calendar View', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
            { icon: Bell, label: 'Reminders', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
          ].map(item => (
            <div
              key={item.label}
              className="flex items-center gap-2.5 p-3 rounded-xl"
              style={{ background: item.bg, border: `1px solid ${item.color}25` }}
            >
              <item.icon size={16} style={{ color: item.color }} />
              <span className="text-white/70 text-sm">{item.label}</span>
            </div>
          ))}
        </div>
        <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <span className="text-violet-300">✨ We've added 5 starter habits to get you going!</span>
          <span className="text-white/50 block text-xs mt-1">You can edit, delete, or add your own anytime.</span>
        </div>
      </div>
    ),
  },
  {
    id: 'dashboard',
    icon: LayoutDashboard,
    iconColor: '#7c3aed',
    iconBg: 'rgba(124,58,237,0.15)',
    title: 'Your Dashboard',
    subtitle: 'Your daily command center',
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          The Dashboard is your home base. Every day, you'll see your scheduled habits and progress.
        </p>
        <div className="space-y-3">
          {[
            { icon: Target, color: '#7c3aed', title: "Today's Progress", desc: 'Shows how many habits you completed today' },
            { icon: Flame, color: '#ef4444', title: 'Streak Counter', desc: 'Your consecutive days of consistency' },
            { icon: TrendingUp, color: '#10b981', title: 'Weekly Chart', desc: 'Bar chart of your 7-day completion rate' },
            { icon: CheckCircle2, color: '#06b6d4', title: 'Complete Habits', desc: 'Tap any habit card to mark it done' },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${item.color}20` }}>
                <item.icon size={15} style={{ color: item.color }} />
              </div>
              <div>
                <p className="text-white text-sm font-medium">{item.title}</p>
                <p className="text-white/40 text-xs mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'habits',
    icon: ListTodo,
    iconColor: '#06b6d4',
    iconBg: 'rgba(6,182,212,0.15)',
    title: 'Managing Habits',
    subtitle: 'Create, edit, and organize habits',
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          Head to <span className="text-cyan-300 font-medium">Habits</span> to manage all your habits in one place.
        </p>
        <div className="space-y-3">
          <div className="p-4 rounded-xl" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Plus size={15} className="text-violet-400" />
              <span className="text-white font-medium text-sm">Creating a Habit</span>
            </div>
            <ul className="space-y-1.5 text-xs text-white/50">
              <li>• Click <span className="text-violet-300">+ New Habit</span> button</li>
              <li>• Set name, description, and choose an icon</li>
              <li>• Pick a color and schedule (daily / specific days)</li>
              <li>• Optionally set a daily reminder time</li>
            </ul>
          </div>
          <div className="p-4 rounded-xl" style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)' }}>
            <p className="text-cyan-300 font-medium text-sm mb-1.5">🔍 Filtering & Search</p>
            <p className="text-white/50 text-xs">Use the search bar, category pills, and All/Completed/Pending filters to find habits quickly.</p>
          </div>
          <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-white/70 text-xs">💡 <span className="text-white/50">Swipe a habit card to reveal Edit and Delete options, or click the card to see detailed stats.</span></p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'calendar',
    icon: Calendar,
    iconColor: '#f59e0b',
    iconBg: 'rgba(245,158,11,0.15)',
    title: 'Calendar View',
    subtitle: 'See your full history',
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          The <span className="text-amber-300 font-medium">Calendar</span> gives you a bird's-eye view of your entire habit journey.
        </p>
        <div className="space-y-3">
          {[
            { emoji: '📅', title: 'Browse Past Dates', desc: 'Navigate to any past day to see which habits were due and completed.' },
            { emoji: '🎯', title: 'Day Overview', desc: 'Click any date to see a full breakdown of scheduled vs completed habits.' },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="text-lg leading-none mt-0.5">{item.emoji}</span>
              <div>
                <p className="text-white text-sm font-medium">{item.title}</p>
                <p className="text-white/40 text-xs mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'analytics',
    icon: BarChart3,
    iconColor: '#10b981',
    iconBg: 'rgba(16,185,129,0.15)',
    title: 'Analytics & Insights',
    subtitle: 'Understand your patterns',
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          The <span className="text-emerald-300 font-medium">Analytics</span> page reveals patterns in your habit data to help you improve.
        </p>
        <div className="space-y-3">
          {[
            { emoji: '📊', title: 'Completion Charts', desc: 'Line and bar charts showing your completion rates over time.' },
            { emoji: '🔥', title: 'Streak History', desc: 'Track your current and longest streaks per habit.' },
            { emoji: '🗺️', title: 'Activity Heatmap', desc: 'GitHub-style heatmap showing your yearly activity at a glance.' },
            { emoji: '🏆', title: 'Best Performers', desc: 'See which habits you\'re most consistent with.' },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="text-lg leading-none mt-0.5">{item.emoji}</span>
              <div>
                <p className="text-white text-sm font-medium">{item.title}</p>
                <p className="text-white/40 text-xs mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'ready',
    icon: CheckCircle2,
    iconColor: '#10b981',
    iconBg: 'rgba(16,185,129,0.15)',
    title: "You're all set! 🚀",
    subtitle: 'Start building your rhythm',
    content: (
      <div className="space-y-4">
        <p className="text-white/60 leading-relaxed">
          You have everything you need to build life-changing habits. Here's a quick recap:
        </p>
        <div className="space-y-2">
          {[
            { step: '1', text: 'Complete your 5 starter habits today', color: '#7c3aed' },
            { step: '2', text: 'Customize or add habits from the Habits page', color: '#06b6d4' },
            { step: '3', text: 'Check your Calendar for a full history view', color: '#f59e0b' },
            { step: '4', text: 'Visit Analytics to track your progress over time', color: '#10b981' },
          ].map(item => (
            <div key={item.step} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-white" style={{ background: item.color }}>
                {item.step}
              </div>
              <p className="text-white/70 text-sm">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="p-4 rounded-xl text-center" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))', border: '1px solid rgba(124,58,237,0.25)' }}>
          <p className="text-white font-semibold mb-1">Consistency is the key 🔑</p>
          <p className="text-white/40 text-xs">Even 1% improvement every day leads to 37× growth in a year.</p>
        </div>
      </div>
    ),
  },
];

interface TutorialModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
  const { dismissTutorial } = useApp();
  const [currentStep, setCurrentStep] = useState(0);

  const handleClose = onClose ?? dismissTutorial;

  const step = TUTORIAL_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === TUTORIAL_STEPS.length - 1;

  const goNext = () => {
    if (isLast) {
      handleClose();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const goPrev = () => {
    if (!isFirst) setCurrentStep(prev => prev - 1);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
            style={{
              background: 'linear-gradient(160deg, #0f0f2a 0%, #0a0a1f 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 0 120px rgba(124,58,237,0.2)',
            }}
          >
            {/* Skip button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/10 transition-all z-10"
            >
              <X size={18} />
            </button>

            {/* Progress dots */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {TUTORIAL_STEPS.map((_, i) => (
                <motion.button
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  animate={{ width: i === currentStep ? 24 : 6 }}
                  className="h-1.5 rounded-full transition-colors"
                  style={{ background: i === currentStep ? '#7c3aed' : 'rgba(255,255,255,0.2)' }}
                />
              ))}
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="px-7 pt-16 pb-6"
              >
                {/* Icon */}
                <div className="flex justify-center mb-5">
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                    className="w-16 h-16 rounded-2xl flex items-center justify-center"
                    style={{ background: step.iconBg, border: `1px solid ${step.iconColor}30` }}
                  >
                    {step.customIcon ? step.customIcon : <step.icon size={30} style={{ color: step.iconColor }} />}
                  </motion.div>
                </div>

                {/* Title */}
                <div className="text-center mb-5">
                  <h2 className="text-white font-bold text-xl mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {step.title}
                  </h2>
                  <p className="text-white/40 text-sm">{step.subtitle}</p>
                </div>

                {/* Content */}
                <div className="mb-6">
                  {step.content}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Footer Navigation */}
            <div
              className="px-7 py-5 flex items-center justify-between"
              style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
            >
              <button
                onClick={goPrev}
                disabled={isFirst}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white/40 hover:text-white/70 disabled:opacity-30 transition-colors text-sm"
              >
                <ChevronLeft size={16} />
                Back
              </button>

              <span className="text-white/25 text-xs">
                {currentStep + 1} / {TUTORIAL_STEPS.length}
              </span>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={goNext}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{
                  background: isLast
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'linear-gradient(135deg, #7c3aed, #5b21b6)',
                }}
              >
                {isLast ? (
                  <>
                    <CheckCircle2 size={15} />
                    Let's Go!
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight size={15} />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
