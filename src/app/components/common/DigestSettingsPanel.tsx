import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Loader, AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { notificationsApi } from '../../services/api';
import type { DigestSettingsPayload } from '../../services/api';
import { toast } from 'sonner';

export function DigestSettingsPanel() {
  const [settings, setSettings] = useState<DigestSettingsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const data = await notificationsApi.getDigestSettings();
      setSettings(data);
    } catch (error) {
      console.error('Failed to fetch digest settings:', error);
      // Set defaults
      setSettings({
        enabled: true,
        frequency: 'weekly',
        day_of_week: 0,
        time: '09:00',
      });
    } finally {
      setLoading(false);
    }
  };


  // Auto-save settings when they change
  useEffect(() => {
    if (!settings) return;

    const saveSettings = async () => {
      try {
        await notificationsApi.updateDigestSettings(settings);
      } catch (error) {
        console.error('Failed to save digest settings:', error);
      }
    };

    const timer = setTimeout(saveSettings, 1000); // Save after 1 second of inactivity
    return () => clearTimeout(timer);
  }, [settings]);



  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader size={16} className="text-white/40 animate-spin" />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="flex items-center gap-2 px-5 py-4 text-white/40">
        <AlertCircle size={16} />
        <span className="text-sm">Failed to load digest settings</span>
      </div>
    );
  }

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)' }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}>
            <Mail size={16} className="text-green-400" />
          </div>
          <div className="text-left">
            <p className="text-white text-sm font-medium">Email Digest Settings</p>
            <p className="text-white/40 text-xs mt-0.5">
              {settings.enabled ? `${settings.frequency === 'weekly' ? 'Weekly' : 'Daily'} digest enabled` : 'Digest disabled'}
            </p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-white/40">
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </motion.div>
      </button>

      {/* Expanded Content */}
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="px-5 py-4 space-y-4 border-t border-white/5">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white text-sm">Enable Email Digest</p>
              <p className="text-white/40 text-xs mt-0.5">Receive a summary of your progress</p>
            </div>
            <button
              onClick={() => setSettings({ ...settings, enabled: !settings.enabled })}
              className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
              style={{ background: settings.enabled ? '#10b981' : 'rgba(255,255,255,0.1)' }}
            >
              <motion.div
                animate={{ x: settings.enabled ? 20 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow"
              />
            </button>
          </div>

          {settings.enabled && (
            <>
              {/* Frequency */}
              <div>
                <p className="text-white text-sm mb-2">Frequency</p>
                <div className="flex gap-2">
                  {['daily', 'weekly'].map(freq => (
                    <button
                      key={freq}
                      onClick={() => setSettings({ ...settings, frequency: freq as any })}
                      className="flex-1 px-3 py-2 rounded-lg text-sm transition-colors capitalize"
                      style={{
                        background: settings.frequency === freq ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)',
                        border: settings.frequency === freq ? '1px solid rgba(16,185,129,0.5)' : '1px solid rgba(255,255,255,0.1)',
                        color: settings.frequency === freq ? '#a7f3d0' : 'rgb(107,114,128)',
                      }}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day of Week (for weekly) */}
              {settings.frequency === 'weekly' && (
                <div>
                  <p className="text-white text-sm mb-2">Send on</p>
                  <select
                    value={settings.day_of_week || 0}
                    onChange={e => setSettings({ ...settings, day_of_week: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-white/30 transition-colors"
                  >
                    {days.map((day, idx) => (
                      <option key={idx} value={idx} className="bg-gray-900">
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Time */}
              <div>
                <p className="text-white text-sm mb-2">Send at</p>
                <input
                  type="time"
                  value={settings.time || '09:00'}
                  onChange={e => setSettings({ ...settings, time: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-white/30 transition-colors"
                />
              </div>

              {/* Info Message */}
              <div className="p-3 rounded-lg" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                  <p className="text-white/60 text-xs">
                    You'll receive a summary email containing your completed habits, pending tasks, and streak updates.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={async () => {
                    try {
                      setLoading(true);
                      await notificationsApi.updateDigestSettings(settings);
                      toast.success('Digest settings saved!');
                    } catch (e) {
                      toast.error('Failed to save settings');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: '#10b981',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(16,185,129,0.2)'
                  }}
                >
                  <CheckCircle2 size={14} />
                  Save Settings
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={async () => {
                    try {
                      setLoading(true);
                      const res = await notificationsApi.sendTestDigest();
                      if (res && res.success) {
                        toast.success('Test digest email sent successfully!');
                      } else {
                        toast.error('Failed to send test digest');
                      }
                    } catch (e: any) {
                      toast.error(e.message || 'Error sending test digest');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.15)'
                  }}
                >
                  <Send size={14} />
                  Send Test Email
                </motion.button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
