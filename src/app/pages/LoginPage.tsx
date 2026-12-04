import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, ArrowLeft, Eye, EyeOff, User, AlertCircle, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RhythmLogoMark } from '../components/common/RhythmLogo';
import { ElegantBackground } from '../components/landing/ElegantBackground';
import { authApi } from '../services/api';

/* ── Google "G" SVG logo ─────────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  );
}

export default function LoginPage({ initialMode = 'signin' }: { initialMode?: 'signin' | 'signup' }) {
  const { login, register, authError } = useApp();
  const navigate = useNavigate();

  const [mode, setMode]         = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [name, setName]         = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [localError, setLocalError] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [resetTokenReceived, setResetTokenReceived] = useState(false);
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('reset');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Automatically open the modal if we have a reset token
  useEffect(() => {
    if (resetToken) {
      setShowForgotModal(true);
    }
  }, [resetToken]);

  const error = localError || authError || '';

  const validate = (): string | null => {
    if (!email.trim())        return 'Please enter your email address.';
    if (!password)            return 'Please enter your password.';
    if (mode === 'signup') {
      if (!name.trim()) return 'Please enter your full name.';
      if (password.length < 8)      return 'Password must be at least 8 characters.';
      if (new TextEncoder().encode(password).length > 72) return 'Password must be at most 72 bytes.';
      if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
      if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
      if (!/[0-9]/.test(password)) return 'Password must contain at least one digit.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    const err = validate();
    if (err) { setLocalError(err); return; }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await register(name.trim(), email.toLowerCase().trim(), password);
      } else {
        await login(email.toLowerCase().trim(), password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setLocalError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    if (!forgotEmail.trim()) {
      setForgotError('Please enter your email address.');
      return;
    }
    setForgotLoading(true);
    try {
      await authApi.requestPasswordReset(forgotEmail.toLowerCase().trim());
      setResetTokenReceived(true);
    } catch (err: any) {
      setForgotError(err.message || 'Failed to process password reset request.');
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setResetTokenReceived(false);
    setResetSuccess(false);
    setForgotEmail('');
    setForgotError('');
    setNewPassword('');
    setConfirmPassword('');
    if (resetToken) {
      navigate('/login'); // clear token from URL
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    if (newPassword.length < 8) {
      setForgotError('Password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setForgotError('Password must include uppercase, lowercase, and a digit.');
      return;
    }
    setResetLoading(true);
    try {
      if (!resetToken) throw new Error("Invalid reset token");
      await authApi.resetPassword(resetToken, newPassword);
      setResetSuccess(true);
    } catch (err: any) {
      setForgotError(err.message || 'An error occurred during password reset.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0d0d1a 0%, #0a0a17 60%, #08080f 100%)' }}
      role="main"
      aria-label="Authentication"
    >
      {/* Elegant background animation */}
      <ElegantBackground />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Back link */}
        <motion.button
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/50 hover:text-white/70 mb-8 transition-colors text-sm"
          aria-label="Go back to home page"
        >
          <ArrowLeft size={16} /> Back to home
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
            e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
          }}
          className="rounded-3xl overflow-hidden card-interactive"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 80px rgba(124,58,237,0.1)',
          }}
        >
          {/* Header */}
          <div className="px-8 pt-8 pb-6 text-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex justify-center mb-4">
              <RhythmLogoMark size={48} />
            </div>
            <h1 className="text-white font-bold mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.35rem' }}>
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-white/50 text-sm">
              {mode === 'signin'
                ? 'Sign in to continue your habit journey'
                : 'Start building better habits today'}
            </p>

            
          </div>

          <div className="px-8 py-7">
            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="name-input" className="block text-white/60 text-xs mb-1.5">Full Name</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" aria-hidden="true" />
                    <input
                      id="name-input"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={e => { setName(e.target.value); setLocalError(''); }}
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all input-interactive"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                      autoComplete="name"
                      aria-required="true"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email-input" className="block text-white/60 text-xs mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" aria-hidden="true" />
                  <input
                    id="email-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setLocalError(''); }}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all input-interactive"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    required
                    autoComplete="email"
                    aria-required="true"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password-input" className="block text-white/60 text-xs mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" aria-hidden="true" />
                  <input
                    id="password-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setLocalError(''); }}
                    className="w-full pl-10 pr-10 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all input-interactive"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    minLength={mode === 'signup' ? 8 : 1}
                    required
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    aria-required="true"
                    aria-describedby={error ? 'auth-error' : undefined}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                    aria-label={showPass ? 'Hide password' : 'Show password'}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="px-3 py-2.5 rounded-xl text-xs text-red-300"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                  role="alert"
                  id="auth-error"
                  aria-live="assertive"
                >
                  {error}
                </motion.div>
              )}

              {mode === 'signin' && (
                <div className="text-right">
                  <button 
                    type="button" 
                    onClick={() => setShowForgotModal(true)}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all mt-2 disabled:opacity-60 flex items-center justify-center gap-2 btn-interactive"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
              >
                {loading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                      className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                    />
                    {mode === 'signin' ? 'Signing in…' : 'Creating account…'}
                  </>
                ) : (
                  mode === 'signin' ? 'Sign In' : 'Create Account'
                )}
              </motion.button>
            </form>

            {/* Info box for sign-in mode */}
            

            <div className="text-center mt-5">
              <span className="text-white/50 text-sm">
                {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
              </span>
              <button
                onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setLocalError(''); }}
                className="text-violet-400 hover:text-violet-300 text-sm font-medium"
              >
                {mode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </div>
          </div>
        </motion.div>

        <p className="text-center text-white/20 text-xs mt-6">
          Your data is encrypted and securely stored in PostgreSQL
        </p>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeForgotModal}
              className="fixed inset-0 bg-black/50 z-40"
            />
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md px-6"
            >
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="px-6 pt-6 pb-4 text-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h2 className="text-white font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.25rem' }}>
                    {resetToken ? 'Enter New Password' : (!resetTokenReceived ? 'Reset Password' : 'Check Your Email')}
                  </h2>
                  <p className="text-white/40 text-sm mt-1">
                    {resetToken
                      ? 'Create a new password for your account'
                      : (!resetTokenReceived 
                          ? 'We will send you a link to reset your password'
                          : 'A reset link has been sent')}
                  </p>
                </div>
                <div className="px-6 py-6">
                  {resetSuccess ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center"
                    >
                      <div className="flex justify-center mb-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.1)' }}>
                          <Check size={24} className="text-emerald-400" />
                        </div>
                      </div>
                      <p className="text-white font-semibold mb-2">Password Reset Successful!</p>
                      <p className="text-white/40 text-sm mb-6">You can now sign in with your new password.</p>
                      <button
                        type="button"
                        onClick={closeForgotModal}
                        className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
                      >
                        Back to Login
                      </button>
                    </motion.div>
                  ) : resetTokenReceived && !resetToken ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center"
                    >
                      <div className="flex justify-center mb-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.1)' }}>
                          <Mail size={24} className="text-emerald-400" />
                        </div>
                      </div>
                      <p className="text-white font-semibold mb-2">Check Your Email</p>
                      <p className="text-white/40 text-sm mb-4">
                        We've sent a password reset link to <span className="text-white">{forgotEmail}</span>
                      </p>
                      <p className="text-white/30 text-xs mb-6">
                        Click the link in the email to reset your password. Check your spam folder if you don't see it.
                      </p>
                      <button
                        type="button"
                        onClick={closeForgotModal}
                        className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
                      >
                        Back to Login
                      </button>
                    </motion.div>
                  ) : resetToken ? (
                    <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                      <div>
                        <label className="block text-white/60 text-xs mb-1.5">New Password</label>
                        <div className="relative">
                          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            type={showPass ? 'text' : 'password'}
                            placeholder="••••••••"
                            value={newPassword}
                            onChange={e => { setNewPassword(e.target.value); setForgotError(''); }}
                            className="w-full pl-10 pr-10 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                            required
                          />
                          <button type="button" onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-white/60 text-xs mb-1.5">Confirm Password</label>
                        <div className="relative">
                          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            type={showPass ? 'text' : 'password'}
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={e => { setConfirmPassword(e.target.value); setForgotError(''); }}
                            className="w-full pl-10 pr-10 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                            required
                          />
                        </div>
                      </div>
                      {forgotError && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="px-3 py-2.5 rounded-xl text-xs text-red-300 flex items-start gap-2"
                          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                          <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                          <span>{forgotError}</span>
                        </motion.div>
                      )}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={(e) => {
                          if (newPassword !== confirmPassword) {
                            setForgotError('Passwords do not match');
                            return;
                          }
                          handleResetPasswordSubmit(e as any);
                        }}
                        disabled={resetLoading}
                        className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
                      >
                        {resetLoading ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                              className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                            />
                            Resetting…
                          </>
                        ) : (
                          'Reset Password'
                        )}
                      </motion.button>
                      <button
                        type="button"
                        onClick={closeForgotModal}
                        className="w-full py-2.5 text-white/60 hover:text-white text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleRequestPasswordReset} className="space-y-4">
                      <div>
                        <label className="block text-white/60 text-xs mb-1.5">Email Address</label>
                        <div className="relative">
                          <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            type="email"
                            placeholder="your@email.com"
                            value={forgotEmail}
                            onChange={e => { setForgotEmail(e.target.value); setForgotError(''); }}
                            className="w-full pl-10 pr-4 py-3 rounded-xl text-white text-sm placeholder:text-white/25 outline-none transition-all"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                            required
                          />
                        </div>
                      </div>
                      {forgotError && (
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="px-3 py-2.5 rounded-xl text-xs text-red-300 flex items-start gap-2"
                          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                        >
                          <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                          <span>{forgotError}</span>
                        </motion.div>
                      )}
                      <motion.button
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={forgotLoading}
                        className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)' }}
                      >
                        {forgotLoading ? (
                          <>
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                              className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
                            />
                            Sending…
                          </>
                        ) : (
                          'Send Reset Link'
                        )}
                      </motion.button>
                      <button
                        type="button"
                        onClick={closeForgotModal}
                        className="w-full py-2.5 text-white/60 hover:text-white text-sm transition-colors"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
