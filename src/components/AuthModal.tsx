import React, { useState, useEffect } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Sparkles,
  BookOpen,
  Clock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SubjectType } from '../types';
import {
  getRememberedEmail,
  setRememberedEmail,
  clearRememberedEmail,
} from '../lib/cloudSyncService';

export const AuthModal: React.FC = () => {
  const {
    showAuthModal,
    setShowAuthModal,
    authMode,
    setAuthMode,
    loginWithEmail,
    signupWithEmail,
    loginWithGoogle,
    resetPassword,
    continueAsGuest,
    settings,
  } = useApp();

  const [email, setEmail] = useState(() => getRememberedEmail());
  const [rememberEmail, setRememberEmail] = useState(() => Boolean(getRememberedEmail()));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [favoriteSubject, setFavoriteSubject] = useState<SubjectType>('Physics');
  const [targetDailyHours, setTargetDailyHours] = useState(4);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showGoogleWaitHint, setShowGoogleWaitHint] = useState(false);
  const googleAttemptRef = React.useRef(0);
  const googleHintTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync remembered email when modal opens and clear transient fields
  useEffect(() => {
    if (showAuthModal) {
      const remembered = getRememberedEmail();
      if (remembered) {
        setEmail(remembered);
        setRememberEmail(true);
      }
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setIsGoogleLoading(false);
      setShowGoogleWaitHint(false);
      setError('');
      setSuccessMsg('');
    }
    return () => {
      if (googleHintTimerRef.current) {
        clearTimeout(googleHintTimerRef.current);
        googleHintTimerRef.current = null;
      }
    };
  }, [showAuthModal]);

  if (!showAuthModal) return null;

  const persistEmailPreference = (emailVal: string) => {
    if (rememberEmail && emailVal.trim()) {
      setRememberedEmail(emailVal.trim());
    } else {
      clearRememberedEmail();
    }
  };

  const handleModeSwitch = (mode: 'login' | 'signup' | 'reset') => {
    setAuthMode(mode);
    setError('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const trimmedEmail = email.trim();

    if (authMode === 'reset') {
      if (!trimmedEmail) {
        setError('Please enter your account email address.');
        return;
      }
      setIsLoading(true);
      try {
        const res = await resetPassword(trimmedEmail);
        if (res.success) {
          persistEmailPreference(trimmedEmail);
          setSuccessMsg(
            `Password reset link sent to ${trimmedEmail}. Please check your inbox and spam folder.`
          );
        } else {
          setError(res.error || 'Could not send reset email.');
        }
      } catch {
        setError('An unexpected error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (authMode === 'login') {
      if (!trimmedEmail || !password) {
        setError('Please enter both your email and password.');
        return;
      }
      setIsLoading(true);
      try {
        const res = await loginWithEmail(trimmedEmail, password);
        if (res.success) {
          persistEmailPreference(trimmedEmail);
        } else {
          setError(res.error || 'Invalid email or password.');
        }
      } catch {
        setError('An unexpected error occurred. Please try again.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Signup flow
    if (!name.trim() || !trimmedEmail || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await signupWithEmail(
        name.trim(),
        trimmedEmail,
        password,
        favoriteSubject,
        Number(targetDailyHours) || 4
      );
      if (res.success) {
        persistEmailPreference(trimmedEmail);
      } else {
        setError(res.error || 'Failed to create account.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const cancelGoogleSignIn = () => {
    googleAttemptRef.current += 1;
    if (googleHintTimerRef.current) {
      clearTimeout(googleHintTimerRef.current);
      googleHintTimerRef.current = null;
    }
    setIsGoogleLoading(false);
    setShowGoogleWaitHint(false);
    setError('Google sign-in canceled. You can try again, allow popups for this site, or use email below.');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccessMsg('');
    setIsGoogleLoading(true);
    setShowGoogleWaitHint(false);

    const attemptId = ++googleAttemptRef.current;
    if (googleHintTimerRef.current) clearTimeout(googleHintTimerRef.current);
    googleHintTimerRef.current = setTimeout(() => {
      if (googleAttemptRef.current === attemptId) {
        setShowGoogleWaitHint(true);
      }
    }, 4000);

    try {
      const signupOverrides =
        authMode === 'signup'
          ? {
              name: name.trim() || undefined,
              favoriteSubject,
              targetDailyHours: Number(targetDailyHours) || 4,
            }
          : undefined;
      const res = await loginWithGoogle(signupOverrides);
      if (googleAttemptRef.current !== attemptId) return;
      if (!res.success && res.error) {
        setError(res.error);
      }
    } catch {
      if (googleAttemptRef.current !== attemptId) return;
      setError('Google sign-in could not be completed. Please try again.');
    } finally {
      if (googleAttemptRef.current === attemptId) {
        if (googleHintTimerRef.current) {
          clearTimeout(googleHintTimerRef.current);
          googleHintTimerRef.current = null;
        }
        setIsGoogleLoading(false);
        setShowGoogleWaitHint(false);
      }
    }
  };

  const isAvengers = settings.theme === 'avengers';

  const passwordMismatch =
    authMode === 'signup' && confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div
        id="auth-modal-card"
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8"
      >
        {/* Top accent glow */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 ${
            isAvengers
              ? 'bg-gradient-to-r from-red-600 via-amber-500 to-cyan-400'
              : 'bg-gradient-to-r from-purple-600 via-emerald-500 to-sky-500'
          }`}
        />

        {/* Close button */}
        <button
          id="close-auth-modal-btn"
          type="button"
          onClick={() => setShowAuthModal(false)}
          aria-label="Close sign-in dialog"
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-purple-500/10 dark:bg-purple-950/50 text-purple-400 mb-3 border border-purple-500/20">
            {authMode === 'login' && <Lock className="w-6 h-6" />}
            {authMode === 'signup' && <Sparkles className="w-6 h-6" />}
            {authMode === 'reset' && <KeyRound className="w-6 h-6" />}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {authMode === 'login' && 'Welcome Back'}
            {authMode === 'signup' && 'Create Your Account'}
            {authMode === 'reset' && 'Reset Password'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {authMode === 'login' &&
              'Sign in to restore your study history, tasks, journal, streak, and settings.'}
            {authMode === 'signup' &&
              'Start fresh with your own private, cloud-synced study space on any device.'}
            {authMode === 'reset' &&
              'Enter your email address and we will send you a password reset link.'}
          </p>
        </div>

        {/* Toggle between Login and Sign Up */}
        {authMode !== 'reset' && (
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-5">
            <button
              type="button"
              id="tab-login-btn"
              onClick={() => handleModeSwitch('login')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'login'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-signup-btn"
              onClick={() => handleModeSwitch('signup')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'signup'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div
            role="status"
            className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-start gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Google Sign In Button (hidden in reset view) */}
        {authMode !== 'reset' && (
          <>
            <button
              type="button"
              id="btn-google-auth-trigger"
              onClick={handleGoogleSignIn}
              disabled={isLoading || isGoogleLoading}
              className="w-full mb-4 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-2.5 shadow-xs transition-colors disabled:opacity-60"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                  <span>
                    {authMode === 'signup'
                      ? 'Creating account with Google...'
                      : 'Signing in with Google...'}
                  </span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>
                    {authMode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}
                  </span>
                </>
              )}
            </button>

            {isGoogleLoading && showGoogleWaitHint && (
              <div className="mb-4 -mt-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2">
                <span>
                  Waiting for Google popup… If no window opened, check your popup blocker or cancel.
                </span>
                <button
                  type="button"
                  onClick={cancelGoogleSignIn}
                  className="shrink-0 font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Cancel
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 my-3 text-slate-400">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-[10px] font-mono uppercase tracking-wider">or with email</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            </div>
          </>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {authMode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-name-input"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Alex Vance"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email-input"
                type="email"
                required
                autoComplete="email"
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {authMode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    id="btn-forgot-password"
                    onClick={() => handleModeSwitch('reset')}
                    className="text-[11px] font-medium text-purple-600 dark:text-purple-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={authMode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {authMode === 'signup' && password.length > 0 && password.length < 6 && (
                <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                  Password must be at least 6 characters.
                </p>
              )}
            </div>
          )}

          {authMode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-confirm-password-input"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-9 pr-10 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 ${
                      passwordMismatch
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-slate-200 dark:border-slate-700 focus:ring-purple-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordMismatch && (
                  <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                    Passwords do not match.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Target Daily (Hrs)
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-target-hours-input"
                      type="number"
                      min="1"
                      max="16"
                      step="0.5"
                      value={targetDailyHours}
                      onChange={(e) => setTargetDailyHours(parseFloat(e.target.value) || 4)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Primary Subject
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      id="auth-fav-subject-select"
                      value={favoriteSubject}
                      onChange={(e) => setFavoriteSubject(e.target.value as SubjectType)}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Biology">Biology</option>
                      <option value="Mathematics">Mathematics</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Remember Email checkbox */}
          {authMode !== 'reset' && (
            <label className="flex items-center gap-2 pt-0.5 cursor-pointer select-none">
              <input
                id="auth-remember-email-checkbox"
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 text-purple-600 focus:ring-purple-500"
              />
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                Remember my email on this device
              </span>
            </label>
          )}

          <button
            type="submit"
            id="auth-submit-btn"
            disabled={isLoading || isGoogleLoading || passwordMismatch}
            className="w-full mt-2 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 font-bold text-white text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>
                  {authMode === 'login' && 'Sign In'}
                  {authMode === 'signup' && 'Create Fresh Account'}
                  {authMode === 'reset' && 'Send Reset Link'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {authMode === 'reset' && (
            <button
              type="button"
              id="btn-back-to-login"
              onClick={() => handleModeSwitch('login')}
              className="w-full py-2 px-3 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </button>
          )}
        </form>

        {/* Note on guest vs account isolation + Guest option */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-center">
          {authMode === 'signup' && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              New accounts start fresh and do not import guest logs from this device.
            </p>
          )}
          <button
            type="button"
            id="btn-guest-login"
            onClick={continueAsGuest}
            className="w-full py-1.5 px-3 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white text-xs font-medium transition-colors"
          >
            Continue as Guest (Local Device Only)
          </button>
        </div>
      </div>
    </div>
  );
};
