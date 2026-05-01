import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, Settings, HelpCircle, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router';

interface ProfileDropdownProps {
  avatar: string;
  name: string;
  email: string;
  onLogout: () => void;
}

export function ProfileDropdown({ avatar, name, email, onLogout }: ProfileDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleSettingsClick = () => {
    navigate('/settings');
    setIsOpen(false);
  };

  const handleLogoutClick = () => {
    onLogout();
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center transition-all"
      >
        <img
          src={avatar}
          alt={name}
          className="w-9 h-9 rounded-full object-cover"
          style={{ border: '2px solid rgba(255,255,255,0.1)' }}
          onError={e => { e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7c3aed&color=fff`; }}
        />
      </motion.button>

      {/* Dropdown Menu */}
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

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-56 rounded-xl shadow-lg z-50 overflow-hidden"
              style={{ background: 'rgba(15, 15, 35, 0.95)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              {/* User Info */}
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-white text-sm font-semibold truncate">{name}</p>
                <p className="text-white/60 text-xs truncate">{email}</p>
              </div>

              {/* Menu Items */}
              <div className="py-2">
                <motion.button
                  whileHover={{ background: 'rgba(255,255,255,0.05)' }}
                  onClick={handleSettingsClick}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-white/80 hover:text-white transition-colors text-sm"
                >
                  <Settings size={16} />
                  Settings
                </motion.button>



                <div className="my-1 border-t border-white/10" />

                <motion.button
                  whileHover={{ background: 'rgba(239, 68, 68, 0.1)' }}
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-red-400 hover:text-red-300 transition-colors text-sm"
                >
                  <LogOut size={16} />
                  Sign Out
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
