import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Check, Mail, Flame, Target, AlertCircle, Zap } from 'lucide-react';
import { notificationsApi } from '../../services/api';
import { playNotificationSound, initAudioContext, enableAudioContext } from '../../utils/notificationSound';
import { toast } from 'sonner';
import type { Notification } from '../../types';

export function NotificationPanel() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const previousUnreadCountRef = useRef<number>(0);
  const audioInitializedRef = useRef<boolean>(false);

  // Initialize audio context on component mount
  useEffect(() => {
    if (!audioInitializedRef.current) {
      initAudioContext();
      audioInitializedRef.current = true;
    }
  }, []);

  // Enable audio context on first user interaction
  useEffect(() => {
    const handleInteraction = () => {
      enableAudioContext();
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };

    document.addEventListener('click', handleInteraction);
    document.addEventListener('touchstart', handleInteraction);

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };
  }, []);

  // Fetch notifications on mount and periodically
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setIsLoading(true);
        const data = await notificationsApi.getAll();
        setNotifications(data);
        const unread = data.filter(n => !n.read).length;
        
        // Play sound if new unread notifications detected
        if (unread > previousUnreadCountRef.current && unread > 0) {
          playNotificationSound('reminder', 0.6);
        }
        
        previousUnreadCountRef.current = unread;
        setUnreadCount(unread);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Auto-mark as read after 2 seconds when open
  useEffect(() => {
    if (isOpen && unreadCount > 0) {
      const timer = setTimeout(() => {
        markAllAsRead();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, unreadCount]);

  // Notifications persist - only mark as read when user explicitly clicks

  const markAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast.error('Failed to mark notification as read.');
      console.error('Failed to mark notification as read:', error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationsApi.delete(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (notifications.find(n => n.id === id && !n.read)) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      toast.error('Failed to delete notification.');
      console.error('Failed to delete notification:', error);
    }
  };

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const clearAllNotifications = async () => {
    if (notifications.length === 0) return;
    try {
      // We need a clear all API endpoint. If not, we'll delete them one by one or add the endpoint.
      // Assuming we'll add /api/notifications/clear-all
      await notificationsApi.deleteAll(); 
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to clear all notifications:', error);
      // Fallback: delete each one if deleteAll is not implemented
      for (const n of notifications) {
        await deleteNotification(n.id);
      }
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'habit_reminder':
        return <Bell size={16} className="text-blue-400" />;
      case 'habit_missed':
        return <AlertCircle size={16} className="text-red-400" />;
      case 'weekly_digest':
        return <Mail size={16} className="text-purple-400" />;
      case 'milestone':
        return <Zap size={16} className="text-yellow-400" />;
      case 'streak_lost':
        return <Flame size={16} className="text-orange-400" />;
      default:
        return <Bell size={16} className="text-white/40" />;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'habit_reminder':
        return 'rgba(59, 130, 246, 0.1)';
      case 'habit_missed':
        return 'rgba(239, 68, 68, 0.1)';
      case 'weekly_digest':
        return 'rgba(168, 85, 247, 0.1)';
      case 'milestone':
        return 'rgba(234, 179, 8, 0.1)';
      case 'streak_lost':
        return 'rgba(249, 115, 22, 0.1)';
      default:
        return 'rgba(255, 255, 255, 0.03)';
    }
  };

  return (
    <>
      {/* Notification Bell Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg transition-colors"
        style={{
          background: isOpen ? 'rgba(255,255,255,0.1)' : 'transparent',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Bell size={20} className="text-white" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ background: 'var(--accent)' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 top-12 w-96 max-h-96 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
              style={{ background: 'rgba(15, 15, 35, 0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <h3 className="text-white font-semibold text-sm">Notifications</h3>
                <div className="flex items-center gap-3">
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-xs text-red-400/70 hover:text-red-400 transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-white/60 hover:text-white transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 hover:bg-white/10 rounded transition-colors"
                  >
                    <X size={16} className="text-white/60" />
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="overflow-y-auto flex-1">
                {isLoading ? (
                  <div className="p-6 text-center text-white/40">
                    <p>Loading...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <Bell size={24} className="text-white/20 mx-auto mb-2" />
                    <p className="text-white/40 text-sm">No notifications yet</p>
                  </div>
                ) : (
                  <div className="space-y-1 p-2">
                    <AnimatePresence>
                      {notifications.map(notification => (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="group p-3 rounded-lg transition-colors cursor-pointer"
                          style={{ background: getNotificationColor(notification.type) }}
                          onClick={() => !notification.read && markAsRead(notification.id)}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1 flex-shrink-0">
                              {getNotificationIcon(notification.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium truncate">
                                {notification.title}
                              </p>
                              <p className="text-white/60 text-xs mt-0.5 line-clamp-2">
                                {notification.message}
                              </p>
                              <p className="text-white/30 text-xs mt-1">
                                {new Date(notification.created_at).toLocaleString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {!notification.read && (
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                  className="p-1 rounded hover:bg-white/10"
                                >
                                  <Check size={14} className="text-green-400" />
                                </motion.button>
                              )}
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="p-1 rounded hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X size={14} className="text-white/40" />
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="px-4 py-2.5 border-t border-white/10 text-center">
                  <span className="text-[11px] text-white/40">
                    {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                  </span>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
