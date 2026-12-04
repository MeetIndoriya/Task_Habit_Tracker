import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Search, Check, Clock, Bell, BellOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ICON_LIBRARY, ICON_CATEGORIES, CATEGORY_MAP } from '../../data/iconLibrary';
import { COLOR_PALETTE, COLOR_GROUPS } from '../../data/colorPalette';
import { toast } from 'sonner';
import type { Habit, ScheduleType } from '../../types';


interface CreateEditHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingHabit?: Habit | null;
}

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DEFAULT_FORM = {
  name: '',
  description: '',
  icon: 'Star',
  color: '#7c3aed',
  category: 'Mind',
  scheduleType: 'daily' as ScheduleType,
  days: [] as number[],
  reminderEnabled: false,
  reminderTime: '08:00',
};

export function CreateEditHabitModal({ isOpen, onClose, editingHabit }: CreateEditHabitModalProps) {
  const { addHabit, updateHabit } = useApp();
  const [activeTab, setActiveTab] = useState<'basics' | 'schedule' | 'appearance'>('basics');
  const [iconSearch, setIconSearch] = useState('');
  const [iconCategory, setIconCategory] = useState('All');
  const [colorGroup, setColorGroup] = useState('All');
  const [form, setForm] = useState(DEFAULT_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [formError, setFormError] = useState('');

  useEffect(() => {
    setFormError('');
    if (editingHabit) {
      setForm({
        name: editingHabit.name,
        description: editingHabit.description,
        icon: editingHabit.icon,
        color: editingHabit.color,
        category: editingHabit.category,
        scheduleType: editingHabit.schedule.type,
        days: editingHabit.schedule.days || [],
        reminderEnabled: editingHabit.reminder.enabled,
        reminderTime: editingHabit.reminder.time,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setActiveTab('basics');
    setIconSearch('');
  }, [editingHabit, isOpen]);

  const filteredIcons = ICON_LIBRARY.filter(icon => {
    const matchSearch = icon.label.toLowerCase().includes(iconSearch.toLowerCase()) ||
      icon.name.toLowerCase().includes(iconSearch.toLowerCase());
    const matchCat = iconCategory === 'All' || icon.category === iconCategory;
    return matchSearch && matchCat;
  });

  const filteredColors = COLOR_PALETTE.filter(c =>
    colorGroup === 'All' || c.group === colorGroup
  );

  const toggleDay = (day: number) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  const handleSubmit = async () => {
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Please enter a habit name.');
      return;
    }
    if (form.scheduleType === 'weekly' && form.days.length === 0) {
      setFormError('Please select at least one day for a weekly habit.');
      setActiveTab('schedule');
      return;
    }
    setIsSaving(true);
    try {
      const habitData = {
        name: form.name.trim(),
        description: form.description.trim(),
        icon: form.icon,
        color: form.color,
        category: form.category,
        schedule: {
          type: form.scheduleType,
          ...(form.scheduleType === 'weekly' && { days: form.days }),
        },
        reminder: {
          enabled: form.reminderEnabled,
          time: form.reminderTime,
        },
      };
      if (editingHabit) {
        await updateHabit(editingHabit.id, habitData);
        toast.success('Habit updated successfully!');
      } else {
        await addHabit(habitData);
        toast.success('Habit created successfully!');
      }
      onClose();
    } catch (err: any) {
      const msg = err?.message || 'Could not save habit. Please try again.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const SelectedIconComp = ICON_LIBRARY.find(i => i.name === form.icon)?.component;

  const tabs = [
    { id: 'basics', label: 'Basics' },
    { id: 'appearance', label: 'Look & Feel' },
    { id: 'schedule', label: 'Schedule' },
  ] as const;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl"
            style={{ background: '#0f0f2a', border: '1px solid rgba(255,255,255,0.08)', maxHeight: '90vh' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <div className="flex items-center gap-3">
                {SelectedIconComp && (
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${form.color}25`, border: `1px solid ${form.color}50` }}>
                    <SelectedIconComp size={20} style={{ color: form.color }} />
                  </div>
                )}
                <div>
                  <h2 className="text-white font-bold">{editingHabit ? 'Edit Habit' : 'Create New Habit'}</h2>
                  <p className="text-white/40 text-xs">{form.name || 'Name your habit...'}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                <X size={18} className="text-white/60" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex px-6 gap-1 border-b border-white/08" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative px-4 py-2.5 text-sm transition-colors rounded-t-lg"
                  style={{ color: activeTab === tab.id ? form.color : 'rgba(255,255,255,0.4)' }}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: form.color }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="overflow-y-auto px-6 py-5" style={{ maxHeight: 'calc(90vh - 220px)' }}>
              <AnimatePresence mode="wait">
                {/* ── BASICS TAB ── */}
                {activeTab === 'basics' && (
                  <motion.div key="basics" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-4">
                    <div>
                      <label className="block text-white/60 text-xs mb-1.5">Habit Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Morning Meditation"
                        value={form.name}
                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl text-white placeholder:text-white/25 outline-none transition-all input-interactive"
                        style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid rgba(255,255,255,0.08)` }}
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-white/60 text-xs mb-1.5">Description</label>
                      <textarea
                        rows={3}
                        placeholder="What does this habit involve?"
                        value={form.description}
                        onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl text-white placeholder:text-white/25 outline-none resize-none input-interactive"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                      />
                    </div>


                    {/* Reminder */}
                    <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {form.reminderEnabled ? <Bell size={16} style={{ color: form.color }} /> : <BellOff size={16} className="text-white/30" />}
                          <div>
                            <p className="text-white text-sm">Daily Reminder</p>
                            <p className="text-white/40 text-xs">Get notified at a set time</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setForm(p => ({ ...p, reminderEnabled: !p.reminderEnabled }))}
                          className="relative w-11 h-6 rounded-full transition-all"
                          style={{ background: form.reminderEnabled ? form.color : 'rgba(255,255,255,0.1)' }}
                        >
                          <motion.div
                            animate={{ x: form.reminderEnabled ? 20 : 2 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute top-1 w-4 h-4 rounded-full bg-white"
                          />
                        </button>
                      </div>
                      {form.reminderEnabled && (
                        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="mt-3 flex items-center gap-2">
                          <Clock size={14} className="text-white/40" />
                          <input
                            type="time"
                            value={form.reminderTime}
                            onChange={e => setForm(p => ({ ...p, reminderTime: e.target.value }))}
                            className="px-3 py-1.5 rounded-lg text-white text-sm outline-none"
                            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
                          />
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* ── APPEARANCE TAB ── */}
                {activeTab === 'appearance' && (
                  <motion.div key="appearance" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-5">
                    {/* Icon Picker */}
                    <div>
                      <label className="block text-white/60 text-xs mb-2">Icon</label>
                      <div className="flex gap-2 mb-3">
                        <div className="relative flex-1">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            placeholder="Search icons..."
                            value={iconSearch}
                            onChange={e => setIconSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-lg text-white text-sm placeholder:text-white/25 outline-none"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                          />
                        </div>
                        <select
                          value={iconCategory}
                          onChange={e => setIconCategory(e.target.value)}
                          className="px-3 py-2 rounded-lg text-white text-sm outline-none"
                          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                        >
                          <option value="All">All</option>
                          {ICON_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="grid grid-cols-8 gap-1.5 max-h-44 overflow-y-auto pr-1">
                        {filteredIcons.map(icon => {
                          const IC = icon.component;
                          const selected = form.icon === icon.name;
                          return (
                            <button
                              key={icon.name}
                              title={icon.label}
                              onClick={() => setForm(p => ({ 
                                ...p, 
                                icon: icon.name,
                                category: icon.category // Auto-categorize based on icon
                              }))}
                              className="flex items-center justify-center rounded-lg transition-all aspect-square"
                              style={{
                                background: selected ? `${form.color}30` : 'rgba(255,255,255,0.04)',
                                border: `1px solid ${selected ? form.color : 'transparent'}`,
                              }}
                            >
                              <IC size={16} style={{ color: selected ? form.color : 'rgba(255,255,255,0.5)' }} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Color Picker */}
                    <div>
                      <label className="block text-white/60 text-xs mb-2">Color</label>
                      <div className="flex gap-2 mb-3 flex-wrap">
                        {['All', ...COLOR_GROUPS].map(group => (
                          <button
                            key={group}
                            onClick={() => setColorGroup(group)}
                            className="px-3 py-1 rounded-full text-xs transition-all"
                            style={{
                              background: colorGroup === group ? form.color : 'rgba(255,255,255,0.06)',
                              color: colorGroup === group ? 'white' : 'rgba(255,255,255,0.5)',
                            }}
                          >
                            {group}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-10 gap-1.5 max-h-36 overflow-y-auto pr-1">
                        {filteredColors.map(color => (
                          <button
                            key={color.value}
                            title={color.name}
                            onClick={() => setForm(p => ({ ...p, color: color.value }))}
                            className="rounded-lg aspect-square relative flex items-center justify-center transition-transform hover:scale-110"
                            style={{
                              background: color.value,
                              border: form.color === color.value ? '2px solid white' : '2px solid transparent',
                            }}
                          >
                            {form.color === color.value && <Check size={10} className="text-white" strokeWidth={3} />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ── SCHEDULE TAB ── */}
                {activeTab === 'schedule' && (
                  <motion.div key="schedule" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-4">
                    <div>
                      <label className="block text-white/60 text-xs mb-3">Frequency</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['daily', 'weekly'] as const).map(type => (
                          <button
                            key={type}
                            onClick={() => setForm(p => ({ ...p, scheduleType: type }))}
                            className="py-3 rounded-xl text-sm capitalize transition-all"
                            style={{
                              background: form.scheduleType === type ? `${form.color}20` : 'rgba(255,255,255,0.04)',
                              border: `1px solid ${form.scheduleType === type ? form.color : 'rgba(255,255,255,0.08)'}`,
                              color: form.scheduleType === type ? form.color : 'rgba(255,255,255,0.5)',
                            }}
                          >
                            {type === 'daily' ? 'Every Day' : 'Specific Days'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {form.scheduleType === 'weekly' && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                        <label className="block text-white/60 text-xs mb-3">Select Days</label>
                        <div className="flex gap-2 flex-wrap">
                          {DAYS.map((day, i) => (
                            <button
                              key={i}
                              onClick={() => toggleDay(i)}
                              title={DAY_LABELS[i]}
                              className="w-10 h-10 rounded-full text-sm font-semibold transition-all"
                              style={{
                                background: form.days.includes(i) ? form.color : 'rgba(255,255,255,0.06)',
                                color: form.days.includes(i) ? 'white' : 'rgba(255,255,255,0.4)',
                              }}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                        {form.days.length > 0 && (
                          <p className="text-xs text-white/40 mt-2">
                            {form.days.map(d => DAY_LABELS[d]).join(', ')}
                          </p>
                        )}
                      </motion.div>
                    )}



                    {form.scheduleType === 'daily' && (
                      <div className="rounded-xl p-4" style={{ background: `${form.color}10`, border: `1px solid ${form.color}20` }}>
                        <p className="text-sm" style={{ color: form.color }}>
                          ✓ This habit will appear every single day in your dashboard.
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {formError && (
              <div className="px-6 pb-2">
                <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2" role="alert">
                  {formError}
                </p>
              </div>
            )}
            <div className="px-6 py-4 flex justify-between items-center" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex gap-1">
                {tabs.map((tab, i) => (
                  <div key={tab.id} className="w-2 h-2 rounded-full transition-all"
                    style={{ background: activeTab === tab.id ? form.color : 'rgba(255,255,255,0.15)' }} />
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={onClose} className="px-4 py-2 rounded-xl text-white/50 text-sm hover:text-white/80 transition-colors">Cancel</button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  disabled={!form.name.trim() || isSaving}
                  className="px-6 py-2 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-40 flex items-center justify-center gap-2 btn-interactive"
                  style={{ 
                    background: isSaving ? '#10b981' : form.color,
                    minWidth: '140px'
                  }}
                >
                  {isSaving ? (
                    <>
                      <Check size={16} />
                      Saved!
                    </>
                  ) : (
                    editingHabit ? 'Save Changes' : 'Create Habit'
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
