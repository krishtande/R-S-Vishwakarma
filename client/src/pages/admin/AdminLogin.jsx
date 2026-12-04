import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Clock,
  X,
  Loader2,
  ArrowRight,
  Fingerprint,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getApiUrl, parseJsonSafe } from '../../utils/adminApi';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitch from '../../components/ui/LanguageSwitch';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import PasswordStrengthMeter from '../../components/auth/PasswordStrengthMeter';

const OTP_LENGTH = 6;

const formatCountdown = (seconds = 0) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const AdminLogin = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Auth capabilities loaded from /api/auth/config
  const [authConfig, setAuthConfig] = useState({
    googleEnabled: false,
    googleClientId: '',
    emailRecoveryEnabled: false,
    minPasswordLength: 8,
  });

  // View state: 'login' | 'forgot'
  const [mode, setMode] = useState('login');

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [showExpiredBanner, setShowExpiredBanner] = useState(
    () => searchParams.get('expired') === '1'
  );
  const [statusNoticeKey, setStatusNoticeKey] = useState('');
  const [showGoogleSetupNotice, setShowGoogleSetupNotice] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState(null);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Forgot password wizard state (1: email, 2: OTP, 3: new password)
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [maskedEmail, setMaskedEmail] = useState('');
  const [resetSessionToken, setResetSessionToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [smtpConfigNotice, setSmtpConfigNotice] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  const otpInputRefs = useRef([]);

  // Check if session cookie is already active & fetch public auth config
  useEffect(() => {
    let active = true;

    fetch(getApiUrl('/api/auth/verify'), { credentials: 'include' })
      .then((res) => {
        if (active && res.ok) {
          navigate('/admin/dashboard', { replace: true });
        }
      })
      .catch(() => {});

    fetch(getApiUrl('/api/auth/config'), { credentials: 'include' })
      .then((res) => (res.ok ? parseJsonSafe(res) : null))
      .then((data) => {
        if (active && data?.success) {
          setAuthConfig({
            googleEnabled: Boolean(data.googleEnabled),
            googleClientId: data.googleClientId || '',
            emailRecoveryEnabled: Boolean(data.emailRecoveryEnabled),
            minPasswordLength: data.minPasswordLength || 8,
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [navigate]);

  // Countdown tick for account lockout
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  // Countdown tick for OTP resend button
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const handlePasswordKeyState = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    setError('');
    setShowExpiredBanner(false);
    setStatusNoticeKey('');
    setShowGoogleSetupNotice(false);
    setLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          rememberMe,
        }),
      });

      const data = await parseJsonSafe(res);

      if (res.ok && data?.success) {
        toast.success(t('admin.login.welcomeToast'));
        navigate('/admin/dashboard', { replace: true });
        return;
      }

      if (res.status === 429 && data?.retryAfterSeconds) {
        setLockoutSeconds(data.retryAfterSeconds);
        setRemainingAttempts(0);
      } else if (typeof data?.remainingAttempts === 'number') {
        setRemainingAttempts(data.remainingAttempts);
      }

      setError(data?.message || t('admin.login.loginFailed'));
    } catch {
      setError(t('admin.login.networkError'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setShowExpiredBanner(false);
    setStatusNoticeKey('');
    setShowGoogleSetupNotice(false);
    setGoogleLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/google'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, rememberMe }),
      });
      const data = await parseJsonSafe(res);

      if (res.ok && data?.success) {
        toast.success(t('admin.login.welcomeToast'));
        navigate('/admin/dashboard', { replace: true });
        return;
      }

      setError(data?.message || t('admin.login.googleAuthFailed'));
    } catch {
      setError(t('admin.login.networkError'));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleUnconfiguredGoogleClick = () => {
    setError('');
    setShowExpiredBanner(false);
    setShowGoogleSetupNotice(true);
  };

  const openForgotPasswordFlow = () => {
    setForgotError('');
    setSmtpConfigNotice(false);
    setForgotIdentifier(identifier.trim());
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setMaskedEmail('');
    setResetSessionToken('');
    setNewPassword('');
    setConfirmPassword('');
    setForgotStep(1);
    setMode('forgot');
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    const targetId = forgotIdentifier.trim();
    if (!targetId) {
      setForgotError(t('admin.login.forgot.identifierRequired'));
      return;
    }

    setForgotError('');
    setSmtpConfigNotice(false);
    setForgotLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/forgot-password'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: targetId }),
      });
      const data = await parseJsonSafe(res);

      if (res.status === 503 && data?.code === 'SMTP_NOT_CONFIGURED') {
        setSmtpConfigNotice(true);
        setForgotError(data.message || t('admin.login.forgot.smtpNotConfigured'));
        return;
      }

      if (res.status === 429 && data?.retryAfterSeconds) {
        setResendSeconds(data.retryAfterSeconds);
        setForgotError(data.message);
        return;
      }

      if (!res.ok || !data?.success) {
        setForgotError(data?.message || t('admin.login.forgot.sendFailed'));
        return;
      }

      setMaskedEmail(data.maskedEmail || targetId);
      setResendSeconds(data.resendCooldownSeconds || 60);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setForgotStep(2);
      toast.success(t('admin.login.forgot.codeSentToast'));
      window.setTimeout(() => otpInputRefs.current[0]?.focus(), 120);
    } catch {
      setForgotError(t('admin.login.networkError'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleOtpDigitChange = (index, rawVal) => {
    const clean = String(rawVal || '').replace(/\D/g, '');
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Handle typing or auto-fill of multiple digits
    const chars = clean.split('');
    setOtpDigits((prev) => {
      const next = [...prev];
      for (let offset = 0; offset < chars.length && index + offset < OTP_LENGTH; offset += 1) {
        next[index + offset] = chars[offset];
      }
      return next;
    });

    const nextFocusIdx = Math.min(OTP_LENGTH - 1, index + chars.length);
    otpInputRefs.current[nextFocusIdx]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((digit, idx) => {
      next[idx] = digit;
    });
    setOtpDigits(next);
    const focusIndex = Math.min(OTP_LENGTH - 1, pasted.length);
    otpInputRefs.current[focusIndex]?.focus();
  };

  const otpValue = otpDigits.join('');

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpValue.length !== OTP_LENGTH) {
      setForgotError(t('admin.login.forgot.enterFullCode'));
      return;
    }

    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/verify-reset-code'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          code: otpValue,
        }),
      });
      const data = await parseJsonSafe(res);

      if (!res.ok || !data?.success || !data?.resetSessionToken) {
        setForgotError(data?.message || t('admin.login.forgot.invalidCode'));
        return;
      }

      setResetSessionToken(data.resetSessionToken);
      setForgotStep(3);
    } catch {
      setForgotError(t('admin.login.networkError'));
    } finally {
      setForgotLoading(false);
    }
  };

  const handleCompleteReset = async (e) => {
    e.preventDefault();
    setForgotError('');

    if (newPassword.length < (authConfig.minPasswordLength || 8)) {
      setForgotError(t('admin.login.forgot.passwordMinLength'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError(t('admin.login.forgot.passwordsDoNotMatch'));
      return;
    }

    setForgotLoading(true);

    try {
      const res = await fetch(getApiUrl('/api/auth/reset-password'), {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          resetSessionToken,
          newPassword,
        }),
      });
      const data = await parseJsonSafe(res);

      if (!res.ok || !data?.success) {
        setForgotError(data?.message || t('admin.login.forgot.resetFailed'));
        return;
      }

      setIdentifier(forgotIdentifier.trim());
      setPassword('');
      setError('');
      setShowExpiredBanner(false);
      setLockoutSeconds(0);
      setRemainingAttempts(null);
      setStatusNoticeKey('admin.login.forgot.resetSuccessBanner');
      setMode('login');
      toast.success(t('admin.login.forgot.resetSuccessToast'));
    } catch {
      setForgotError(t('admin.login.networkError'));
    } finally {
      setForgotLoading(false);
    }
  };

  const showcaseHighlights = [
    {
      icon: Fingerprint,
      title: t('admin.login.showcase.feature1Title'),
      desc: t('admin.login.showcase.feature1Desc'),
    },
    {
      icon: Sparkles,
      title: t('admin.login.showcase.feature2Title'),
      desc: t('admin.login.showcase.feature2Desc'),
    },
    {
      icon: KeyRound,
      title: t('admin.login.showcase.feature3Title'),
      desc: t('admin.login.showcase.feature3Desc'),
    },
    {
      icon: ShieldCheck,
      title: t('admin.login.showcase.feature4Title'),
      desc: t('admin.login.showcase.feature4Desc'),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F3EE] dark:bg-[#0D0B09] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient luxury glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-24 w-96 h-96 rounded-full bg-accent/15 blur-[130px]" />
        <div className="absolute -bottom-40 -right-24 w-96 h-96 rounded-full bg-primary/15 dark:bg-accent/10 blur-[140px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-5xl bg-white dark:bg-[#181411] rounded-3xl shadow-2xl shadow-black/10 dark:shadow-black/60 border border-gray-200/80 dark:border-white/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Luxury Brand & Security Panel (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#1C1612] via-[#130F0C] to-[#0B0907] text-white p-10 relative overflow-hidden border-r border-white/10">
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-accent/15 blur-[90px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#8D6E63]/15 blur-[90px] translate-y-1/3 -translate-x-1/3 pointer-events-none" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-widest uppercase bg-white/5 border border-white/10 text-accent mb-6">
              <ShieldCheck size={14} />
              {t('admin.login.showcase.eyebrow')}
            </span>
            <h1 className="text-3xl font-heading font-bold tracking-tight text-white leading-tight mb-3">
              R.S. Vishwakarma <span className="text-accent">&amp; Company</span>
            </h1>
            <p className="text-sm text-gray-300/85 leading-relaxed">
              {t('admin.login.showcase.description')}
            </p>
          </div>

          <div className="relative z-10 space-y-4 my-8">
            {showcaseHighlights.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.07]"
              >
                <div className="w-9 h-9 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0 mt-0.5">
                  <item.icon size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-gray-300 hover:text-accent transition-colors"
            >
              <ArrowLeft size={15} />
              <span>{t('admin.login.backToWebsite')}</span>
            </Link>
            <span className="text-[11px] text-gray-500 font-medium">SSL · HttpOnly · AES/HS256</span>
          </div>
        </aside>

        {/* Right Interactive Auth Panel */}
        <section className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between">
          {/* Top Utility Controls */}
          <div className="flex items-center justify-between gap-3 mb-8">
            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-[#A9A197] hover:text-accent transition-colors"
            >
              <ArrowLeft size={14} />
              <span>{t('admin.login.backToWebsite')}</span>
            </Link>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle isSolid />
              <LanguageSwitch isSolid />
            </div>
          </div>

          <div className="max-w-md w-full mx-auto my-auto">
            <AnimatePresence mode="wait">
              {mode === 'login' ? (
                <motion.div
                  key="login-view"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-7">
                    <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                      <Lock size={22} />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                      {t('admin.login.badge')}
                    </h2>
                    <p className="text-gray-500 dark:text-[#A9A197] mt-1.5 text-sm">
                      {t('admin.login.subtitle')}
                    </p>
                  </div>

                  {/* Success banner (e.g., after password reset) */}
                  {statusNoticeKey && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                    >
                      <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                      <span>{t(statusNoticeKey)}</span>
                    </div>
                  )}

                  {/* Session expired banner (?expired=1) */}
                  {showExpiredBanner && !error && (
                    <div
                      role="alert"
                      className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                    >
                      {t('admin.login.sessionExpired')}
                    </div>
                  )}

                  {/* Lockout countdown banner */}
                  {lockoutSeconds > 0 && (
                    <div
                      role="alert"
                      className="flex items-center justify-between gap-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                    >
                      <div className="flex items-center gap-2">
                        <Clock size={17} className="shrink-0" />
                        <span>{t('admin.login.lockoutBanner')}</span>
                      </div>
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900/60">
                        {formatCountdown(lockoutSeconds)}
                      </span>
                    </div>
                  )}

                  {/* Error alert */}
                  {error && (
                    <div
                      role="alert"
                      className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                    >
                      <p>{error}</p>
                      {remainingAttempts !== null && remainingAttempts > 0 && remainingAttempts <= 3 && (
                        <p className="text-xs mt-1 text-red-500/90 dark:text-red-300/80">
                          {t('admin.login.attemptsRemaining', { count: remainingAttempts })}
                        </p>
                      )}
                    </div>
                  )}

                  <form className="space-y-4" onSubmit={handleLoginSubmit}>
                    {/* Email or Username */}
                    <div>
                      <label
                        htmlFor="admin-identifier"
                        className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1.5"
                      >
                        {t('admin.login.identifierLabel')}
                      </label>
                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                        />
                        <input
                          id="admin-identifier"
                          name="identifier"
                          type="text"
                          autoComplete="username"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          className="w-full pl-10 pr-10 py-3 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                          placeholder={t('admin.login.identifierPlaceholder')}
                        />
                        {identifier && (
                          <button
                            type="button"
                            onClick={() => setIdentifier('')}
                            aria-label="Clear email or username"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] p-1"
                          >
                            <X size={15} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Password + Caps Lock + Show/Hide */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label
                          htmlFor="admin-password"
                          className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2]"
                        >
                          {t('admin.login.passwordLabel')}
                        </label>
                        {capsLockOn && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-700/40">
                            <AlertTriangle size={11} />
                            {t('admin.login.capsLockWarning')}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Lock
                          size={18}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                        />
                        <input
                          id="admin-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onKeyDown={handlePasswordKeyState}
                          onKeyUp={handlePasswordKeyState}
                          className="w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] p-1"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    {/* Remember me & Forgot password */}
                    <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded border-gray-300 dark:border-white/20 text-accent focus:ring-accent/40 accent-[#C8A97E] shrink-0"
                        />
                        <span className="text-xs sm:text-sm text-gray-600 dark:text-[#C8BFB4] whitespace-nowrap">
                          {t('admin.login.rememberMe')}
                        </span>
                      </label>

                      <button
                        type="button"
                        onClick={openForgotPasswordFlow}
                        className="text-xs sm:text-sm font-semibold text-primary dark:text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t('admin.login.forgotPasswordLink')}
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || googleLoading || lockoutSeconds > 0}
                      className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-3.5 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-all shadow-lg shadow-primary/15 dark:shadow-accent/10 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>{t('admin.login.signingIn')}</span>
                        </>
                      ) : (
                        <>
                          <span>{t('admin.login.signIn')}</span>
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="w-full border-t border-gray-200 dark:border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase tracking-wider">
                      <span className="px-3 bg-white dark:bg-[#181411] text-gray-400 dark:text-[#8E857B] font-semibold">
                        {t('admin.login.orContinueWith')}
                      </span>
                    </div>
                  </div>

                  {/* Google OAuth Button */}
                  <GoogleSignInButton
                    googleEnabled={authConfig.googleEnabled}
                    googleClientId={authConfig.googleClientId}
                    disabled={loading || lockoutSeconds > 0}
                    loading={googleLoading}
                    onCredential={handleGoogleCredential}
                    onUnconfiguredClick={handleUnconfiguredGoogleClick}
                    onScriptError={(msg) => setError(msg)}
                  />

                  {showGoogleSetupNotice && (
                    <div
                      role="status"
                      className="mt-3 p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 text-blue-700 dark:text-blue-200 text-xs leading-relaxed"
                    >
                      {t('admin.login.googleSetupRequired')}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="forgot-view"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-[#A9A197] hover:text-dark dark:hover:text-[#F5EFE6] mb-5 cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>{t('admin.login.forgot.backToLogin')}</span>
                  </button>

                  {/* Step Indicator */}
                  <div className="flex items-center gap-2 mb-6">
                    {[1, 2, 3].map((step) => (
                      <div key={step} className="flex items-center gap-2 flex-1">
                        <div
                          className={`h-1.5 w-full rounded-full transition-colors ${
                            forgotStep >= step ? 'bg-accent' : 'bg-gray-200 dark:bg-white/10'
                          }`}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mb-4">
                      <KeyRound size={22} />
                    </div>
                    <h2 className="text-2xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
                      {t('admin.login.forgot.title')}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-[#A9A197] mt-1.5">
                      {forgotStep === 1 && t('admin.login.forgot.step1Subtitle')}
                      {forgotStep === 2 &&
                        t('admin.login.forgot.step2Subtitle', { email: maskedEmail || forgotIdentifier })}
                      {forgotStep === 3 && t('admin.login.forgot.step3Subtitle')}
                    </p>
                  </div>

                  {forgotError && (
                    <div
                      role="alert"
                      className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                    >
                      {forgotError}
                    </div>
                  )}

                  {smtpConfigNotice && (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-200 text-xs leading-relaxed mb-5 space-y-1.5">
                      <p className="font-semibold">{t('admin.login.forgot.smtpHelpTitle')}</p>
                      <p>{t('admin.login.forgot.smtpHelpCli')}</p>
                    </div>
                  )}

                  {/* Step 1: Enter Admin Email / Username */}
                  {forgotStep === 1 && (
                    <form onSubmit={handleRequestOtp} className="space-y-4">
                      <div>
                        <label
                          htmlFor="forgot-identifier"
                          className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1.5"
                        >
                          {t('admin.login.identifierLabel')}
                        </label>
                        <div className="relative">
                          <Mail
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                          />
                          <input
                            id="forgot-identifier"
                            type="text"
                            required
                            value={forgotIdentifier}
                            onChange={(e) => setForgotIdentifier(e.target.value)}
                            placeholder={t('admin.login.identifierPlaceholder')}
                            className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={forgotLoading}
                        className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-3.5 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                      >
                        {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                        <span>{t('admin.login.forgot.sendCode')}</span>
                      </button>
                    </form>
                  )}

                  {/* Step 2: Verify 6-Digit OTP */}
                  {forgotStep === 2 && (
                    <form onSubmit={handleVerifyOtp} className="space-y-5">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2.5">
                          {t('admin.login.forgot.otpLabel')}
                        </label>
                        <div className="grid grid-cols-6 gap-2 sm:gap-2.5" onPaste={handleOtpPaste}>
                          {otpDigits.map((digit, index) => (
                            <input
                              key={index}
                              ref={(el) => {
                                otpInputRefs.current[index] = el;
                              }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={index === 0 ? 'one-time-code' : 'off'}
                              maxLength={OTP_LENGTH}
                              value={digit}
                              onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                              onKeyDown={(e) => handleOtpKeyDown(index, e)}
                              aria-label={`Verification digit ${index + 1}`}
                              className="h-12 sm:h-14 text-center text-lg sm:text-xl font-mono font-bold bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/15 rounded-xl text-dark dark:text-[#F5EFE6] focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/25 transition-all"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => setForgotStep(1)}
                          className="text-gray-500 dark:text-[#A9A197] hover:underline cursor-pointer"
                        >
                          {t('admin.login.forgot.changeEmail')}
                        </button>
                        <button
                          type="button"
                          disabled={resendSeconds > 0 || forgotLoading}
                          onClick={() => handleRequestOtp()}
                          className="font-semibold text-primary dark:text-accent hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                        >
                          {resendSeconds > 0
                            ? t('admin.login.forgot.resendIn', { seconds: resendSeconds })
                            : t('admin.login.forgot.resendCode')}
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={forgotLoading || otpValue.length !== OTP_LENGTH}
                        className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-3.5 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                      >
                        {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                        <span>{t('admin.login.forgot.verifyCode')}</span>
                      </button>
                    </form>
                  )}

                  {/* Step 3: Set New Strong Password */}
                  {forgotStep === 3 && (
                    <form onSubmit={handleCompleteReset} className="space-y-4">
                      <div>
                        <label
                          htmlFor="forgot-new-password"
                          className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1.5"
                        >
                          {t('admin.login.forgot.newPasswordLabel')}
                        </label>
                        <div className="relative">
                          <Lock
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                          />
                          <input
                            id="forgot-new-password"
                            type={showNewPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            minLength={authConfig.minPasswordLength || 8}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword((prev) => !prev)}
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] p-1"
                          >
                            {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>

                        <PasswordStrengthMeter password={newPassword} />
                      </div>

                      <div>
                        <label
                          htmlFor="forgot-confirm-password"
                          className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-1.5"
                        >
                          {t('admin.login.forgot.confirmPasswordLabel')}
                        </label>
                        <div className="relative">
                          <Lock
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                          />
                          <input
                            id="forgot-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#221D19] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] rounded-xl focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] p-1"
                          >
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={forgotLoading}
                        className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-3.5 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                      >
                        {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                        <span>{t('admin.login.forgot.updatePassword')}</span>
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Security Footer */}
          <p className="text-center text-[11px] text-gray-400 dark:text-[#7D746A] mt-8">
            {t('admin.login.securityFooter')}
          </p>
        </section>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
