import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell, Shield, LogOut, ChevronRight,
  Check, Sparkles, Mail, Camera, HelpCircle, Trash2, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { userApi } from '../services/api';
import { useNavigate } from 'react-router';
import { TutorialModal } from '../components/common/TutorialModal';
import { DigestSettingsPanel } from '../components/common/DigestSettingsPanel';
import { toast } from 'sonner';
import { SettingsPageSkeleton } from '../components/common/Skeleton';

const ACCENT_COLORS = [
  { name: 'MongoDB Green', value: '#00ed64' },
  { name: 'Deep Teal', value: '#00684a' },
  { name: 'Security Purple', value: '#7b3ff2' },
  { name: 'Search Orange', value: '#fa6e39' },
  { name: 'Accent Pink', value: '#f06bb8' },
  { name: 'Cloud Blue', value: '#3d4f9f' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-white/50 text-xs uppercase tracking-widest mb-3 px-1">{title}</h3>
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {children}
      </div>
    </div>
  );
}

function SettingRow({ icon: Icon, label, desc, children, color = '#7c3aed' }: {
  icon: any; label: string; desc?: string; children?: React.ReactNode; color?: string;
}) {
  return (
    <div className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}20` }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm">{label}</p>
        {desc && <p className="text-white/45 text-xs mt-0.5">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ enabled, onChange, color = '#7c3aed' }: { enabled: boolean; onChange: () => void; color?: string }) {
  return (
    <button
      onClick={onChange}
      className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
      style={{ background: enabled ? color : 'rgba(255,255,255,0.1)' }}
    >
      <motion.div
        animate={{ x: enabled ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
      />
    </button>
  );
}

export default function SettingsPage() {
  const { user, isLoading, logout, updateUser, habits, accentColor, setAccentColor } = useApp();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(user?.notifications ?? true);
  const [streakAlerts, setStreakAlerts] = useState(() => localStorage.getItem('rhythm_streak_alerts') !== 'false');
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(user?.name || '');
  const [showTutorial, setShowTutorial] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [localAccentColor, setLocalAccentColor] = useState(accentColor);
  const [isSavingColor, setIsSavingColor] = useState(false);

  useEffect(() => {
    if (user) {
      setNotifications(user.notifications);
      setNameValue(user.name);
    }
  }, [user]);

  if (isLoading || !user) {
    return <SettingsPageSkeleton />;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSaveName = async () => {
    const trimmed = nameValue.trim();
    if (!trimmed) {
      toast.error('Display name cannot be empty.');
      setNameValue(user.name);
      setEditingName(false);
      return;
    }
    setEditingName(false);
    if (trimmed === user.name) return;
    try {
      await updateUser({ name: trimmed });
      toast.success('Display name updated!');
    } catch (err: any) {
      setNameValue(user.name);
      toast.error(err?.message || 'Failed to update display name.');
    }
  };

  const handleNotificationsToggle = async () => {
    const prevVal = notifications;
    const newVal = !prevVal;
    setNotifications(newVal);
    try {
      await updateUser({ notifications: newVal });
      if (newVal) toast.success('Push notifications enabled!');
      else toast.info('Push notifications disabled.');
    } catch (err: any) {
      setNotifications(prevVal);
      toast.error(err?.message || 'Failed to update notification preference.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a PNG, JPEG, WebP, or GIF image.');
      return;
    }
    if (file.size > 500 * 1024) {
      toast.error('Image must be smaller than 500 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        await updateUser({ avatar: reader.result as string });
        toast.success('Profile photo updated!');
      } catch (err: any) {
        toast.error(err?.message || 'Failed to upload profile photo.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAccount = async () => {
    if (confirmDeleteText.trim().toUpperCase() !== 'DELETE') {
      toast.error('Please type DELETE to confirm.');
      return;
    }
    setDeletingAccount(true);
    try {
      await userApi.deleteAccount();
      toast.success('Account deleted.');
      logout();
      navigate('/');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSaveColor = () => {
    setIsSavingColor(true);
    setAccentColor(localAccentColor);
    setTimeout(() => {
      setIsSavingColor(false);
      toast.success("Accent color updated!");
    }, 600);
  };

  // Stats
  const totalHabits = habits.length;
  const completedDatesAll = habits.reduce((sum, h) => sum + h.completedDates.length, 0);
  const longestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.longestStreak || 0)) : 0;

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      {/* Tutorial re-trigger */}
      {showTutorial && <TutorialModal isOpen={true} onClose={() => setShowTutorial(false)} />}

      <div className="mb-8">
        <h1 className="text-white font-bold" style={{ fontSize: '1.75rem', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Settings</h1>
        <p className="text-white/50 text-sm mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-6 mb-6 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.05))',
          border: '1px solid rgba(124,58,237,0.25)',
        }}
      >
        <div className="flex items-center gap-5">
          <div className="relative">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover"
              onError={e => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=7c3aed&color=fff&size=128`; }}
            />
            <label
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
              style={{ background: 'var(--accent)', border: '2px solid #08080f' }}
              title="Change avatar"
            >
              <Camera size={10} className="text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>
          <div className="flex-1">
            {editingName ? (
              <div className="flex items-center gap-2">
                <input
                  value={nameValue}
                  onChange={e => setNameValue(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                  className="bg-transparent border-b border-violet-400 text-white text-lg font-semibold outline-none pb-0.5 flex-1"
                  autoFocus
                />
                <button onClick={handleSaveName} className="text-violet-400 hover:text-violet-300 p-1">
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="text-white font-semibold text-lg">{user?.name}</h2>
                <button onClick={() => setEditingName(true)} className="text-white/30 hover:text-white/60 text-xs">
                  Edit
                </button>
              </div>
            )}
            <div className="flex items-center gap-1.5 mt-1">
              <Mail size={12} className="text-white/40" />
              <p className="text-white/55 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            { label: 'Active Habits', value: totalHabits },
            { label: 'Total Check-ins', value: completedDatesAll },
            { label: 'Best Streak', value: `${longestStreak}` },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <p className="text-white font-bold text-xl">{stat.value}</p>
              <p className="text-white/50 text-xs mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Appearance - Theme Mode & Accent Color */}
      <Section title="Appearance">
        <div className="px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white text-sm">Accent Color</p>
            {localAccentColor !== accentColor && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={handleSaveColor}
                disabled={isSavingColor}
                className="text-[10px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider transition-all"
                style={{ 
                  background: isSavingColor ? '#10b981' : localAccentColor, 
                  color: 'white',
                  boxShadow: `0 4px 12px ${localAccentColor}40`
                }}
              >
                {isSavingColor ? 'Saved' : 'Save Changes'}
              </motion.button>
            )}
          </div>
          <div className="flex gap-2.5 flex-wrap">
            {ACCENT_COLORS.map(c => (
              <button
                key={c.value}
                title={c.name}
                onClick={() => setLocalAccentColor(c.value)}
                className="w-9 h-9 rounded-xl transition-all hover:scale-110 relative flex items-center justify-center cursor-pointer"
                style={{
                  background: c.value,
                  border: localAccentColor === c.value ? '2px solid white' : '1px solid rgba(255,255,255,0.1)',
                  boxShadow: localAccentColor === c.value ? `0 0 15px ${c.value}60` : 'none'
                }}
              >
                {localAccentColor === c.value && <Check size={14} className="text-white" strokeWidth={3} />}
              </button>
            ))}
          </div>
          <p className="text-white/35 text-xs mt-3">Personalize the dashboard and UI elements</p>
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications">
        <SettingRow icon={Bell} label="Push Notifications" desc="Habit reminders and alerts" color="#06b6d4">
          <Toggle enabled={notifications} onChange={handleNotificationsToggle} color="#06b6d4" />
        </SettingRow>
        <SettingRow icon={Sparkles} label="Streak Alerts" desc="Get notified before losing a streak" color="#f59e0b">
          <Toggle enabled={streakAlerts} onChange={() => {
            const newVal = !streakAlerts;
            setStreakAlerts(newVal);
            localStorage.setItem('rhythm_streak_alerts', String(newVal));
            if (newVal) toast.success("Streak alerts enabled!");
            else toast.info("Streak alerts disabled.");
          }} color="#f59e0b" />
        </SettingRow>
      </Section>

      {/* Email Digest Settings */}
      <div className="mb-6">
        <h3 className="text-white/50 text-xs uppercase tracking-widest mb-3 px-1">Email Digest</h3>
        <DigestSettingsPanel />
      </div>
  
      {/* Help & Support */}
      <Section title="Help">
        <SettingRow icon={HelpCircle} label="View Tutorial" desc="Replay the onboarding walkthrough" color="#7c3aed">
          <button
            onClick={() => setShowTutorial(true)}
            className="text-xs px-3 py-1.5 rounded-lg text-violet-300 transition-colors"
            style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}
          >
            Show
          </button>
        </SettingRow>
        <SettingRow icon={Mail} label="Support & Bug Reports" desc="supportrhythm@gmail.com" color="#06b6d4">
          <a
            href="mailto:supportrhythm@gmail.com?subject=Habitry%20Support"
            className="text-xs px-3 py-1.5 rounded-lg text-cyan-300 transition-colors hover:text-cyan-200"
            style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}
          >
            Email
          </a>
        </SettingRow>
      </Section>

      {/* Account */}
      <Section title="Account">
        <button
          type="button"
          onClick={() => { setConfirmDeleteText(''); setShowSecurityModal(true); }}
          className="w-full text-left hover:bg-white/[0.02] transition-colors"
        >
          <SettingRow icon={Shield} label="Privacy & Security" desc="Manage your data and account security" color="#7c3aed">
            <ChevronRight size={16} className="text-white/30" />
          </SettingRow>
        </button>
        <div className="px-5 py-4">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleLogout}
            className="flex items-center gap-3 w-full p-3 rounded-xl transition-colors text-red-400 hover:bg-red-500/10"
            style={{ border: '1px solid rgba(239,68,68,0.15)' }}
          >
            <LogOut size={16} />
            <span className="text-sm">Sign Out</span>
          </motion.button>
        </div>
      </Section>

      {/* Privacy & Security Modal */}
      <AnimatePresence>
        {showSecurityModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md rounded-2xl p-6 space-y-5"
              style={{ background: '#0f0f2a', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Shield size={18} className="text-violet-400" />
                  <h3 className="text-white font-semibold">Privacy &amp; Security</h3>
                </div>
                <button onClick={() => setShowSecurityModal(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-white/50">
                  <X size={16} />
                </button>
              </div>
              <div className="rounded-xl p-4 text-xs text-white/60 space-y-2" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p>Your password is salted and hashed with bcrypt, and API requests are authenticated with signed JWT tokens.</p>
                <p>To reset your password, sign out and use <span className="text-white">Forgot password</span> on the sign-in screen.</p>
              </div>
              <div className="rounded-xl p-4 space-y-3" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <p className="text-red-300 text-xs font-semibold flex items-center gap-1.5">
                  <Trash2 size={14} /> Danger Zone — Delete Account
                </p>
                <p className="text-white/50 text-xs">
                  Deactivates your account and hides all habits. Type <span className="text-white font-semibold">DELETE</span> below to confirm.
                </p>
                <input
                  type="text"
                  value={confirmDeleteText}
                  onChange={e => setConfirmDeleteText(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="w-full px-3 py-2 rounded-lg text-white text-xs outline-none"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(239,68,68,0.3)' }}
                />
                <button
                  type="button"
                  disabled={deletingAccount || confirmDeleteText.trim().toUpperCase() !== 'DELETE'}
                  onClick={handleDeleteAccount}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 transition-colors"
                >
                  {deletingAccount ? 'Deleting Account…' : 'Delete My Account'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
