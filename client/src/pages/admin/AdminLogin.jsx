import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  X,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import { getApiUrl, parseJsonSafe } from '../../utils/adminApi';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitch from '../../components/ui/LanguageSwitch';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import PasswordStrengthMeter from '../../components/auth/PasswordStrengthMeter';

const OTP_LENGTH = 6;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const formatCountdown = (seconds = 0) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

/**
 * Brand crest monogram matching R.S. Vishwakarma & Company's warm woodcraft palette.
 */
const BrandCrestLogo = () => (
  <div className="flex flex-col items-center text-center mb-6">
    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5D4037] via-[#4A322B] to-[#2E1F1A] border border-[#C8A97E]/60 shadow-lg shadow-[#5D4037]/20 dark:shadow-black/50 flex items-center justify-center mb-3 relative">
      <div className="w-10 h-10 rounded-xl border border-[#C8A97E]/70 flex items-center justify-center">
        <span className="font-heading font-bold text-sm tracking-wider text-[#F9F7F5]">
          RS<span className="text-[#C8A97E]">V</span>
        </span>
      </div>
    </div>
    <p className="font-heading font-bold text-base tracking-tight text-primary dark:text-accent">
      R.S. Vishwakarma &amp; Company
    </p>
  </div>
);

const AdminLogin = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Client build-time env fallback merged with runtime /api/auth/config
  const envGoogleClientId = String(import.meta.env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const [authConfig, setAuthConfig] = useState({
    googleEnabled: Boolean(envGoogleClientId),
    googleClientId: envGoogleClientId,
    emailRecoveryEnabled: false,
    minPasswordLength: 8,
  });

  // View state: 'login' | 'forgot'
  const [mode, setMode] = useState('login');

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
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

  // Redirect if session cookie is already active & fetch public auth config cleanly without 401 console noise
  useEffect(() => {
    let active = true;

    fetch(getApiUrl('/api/auth/config'), { credentials: 'include' })
      .then((res) => (res.ok ? parseJsonSafe(res) : null))
      .then((data) => {
        if (!active || !data?.success) return;
        if (data.authenticated) {
          navigate('/admin/dashboard', { replace: true });
          return;
        }
        const resolvedId = (envGoogleClientId || data.googleClientId || '').trim();
        setAuthConfig({
          googleEnabled: Boolean(resolvedId),
          googleClientId: resolvedId,
          emailRecoveryEnabled: Boolean(data.emailRecoveryEnabled),
          minPasswordLength: data.minPasswordLength || 8,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [navigate, envGoogleClientId]);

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

  const validateEmailField = (value) => {
    const trimmed = String(value || '').trim();
    if (!trimmed) return 'emailRequired';
    if (!EMAIL_REGEX.test(trimmed)) return 'emailInvalid';
    return '';
  };

  const validatePasswordField = (value) => {
    const raw = String(value || '');
    if (!raw) return 'passwordRequired';
    if (raw.length < 6) return 'passwordMin';
    return '';
  };

  const handleEmailChange = (e) => {
    const next = e.target.value;
    setEmail(next);
    if (touched.email) {
      setFieldErrors((prev) => ({ ...prev, email: validateEmailField(next) }));
    }
  };

  const handlePasswordChange = (e) => {
    const next = e.target.value;
    setPassword(next);
    if (touched.password) {
      setFieldErrors((prev) => ({ ...prev, password: validatePasswordField(next) }));
    }
  };

  const handlePasswordKeyState = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    const emailErr = validateEmailField(email);
    const passwordErr = validatePasswordField(password);
    setTouched({ email: true, password: true });
    setFieldErrors({ email: emailErr, password: passwordErr });

    if (emailErr || passwordErr) {
      return;
    }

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
          email: email.trim(),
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
    setForgotIdentifier(email.trim());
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

      setEmail(forgotIdentifier.trim());
      setPassword('');
      setError('');
      setFieldErrors({ email: '', password: '' });
      setTouched({ email: false, password: false });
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

  return (
    <div className="min-h-screen bg-[#F9F7F5] dark:bg-[#110F0D] flex flex-col justify-between py-6 px-4 sm:px-6 relative overflow-hidden transition-colors duration-300">
      {/* Subtle Brand Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="hidden sm:block absolute -top-32 left-1/4 w-[420px] h-[420px] rounded-full bg-[#C8A97E]/15 dark:bg-[#C8A97E]/10 blur-[130px]" />
        <div className="hidden sm:block absolute -bottom-32 right-1/4 w-[420px] h-[420px] rounded-full bg-[#5D4037]/12 dark:bg-[#8D6E63]/12 blur-[140px]" />
      </div>

      {/* Top Navigation Utility Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium text-[#5D4037] dark:text-[#D4CCC2] hover:text-[#C8A97E] dark:hover:text-[#C8A97E] bg-white/80 dark:bg-[#1B1714]/85 backdrop-blur-md px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full border border-[#E7DED3] dark:border-white/10 shadow-xs transition-colors min-w-0 truncate"
        >
          <ArrowLeft size={15} className="shrink-0" />
          <span className="truncate">{t('admin.login.backToWebsite')}</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ThemeToggle isSolid />
          <LanguageSwitch isSolid />
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md bg-white dark:bg-[#1B1714] rounded-3xl shadow-2xl shadow-[#5D4037]/10 dark:shadow-black/60 border border-[#EAE1D6] dark:border-white/10 p-5 sm:p-9 relative overflow-hidden"
        >
          {/* Top Accent Hairline */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#5D4037] via-[#C8A97E] to-[#5D4037]" />

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.div
                key="login-view"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
              >
                <BrandCrestLogo />

                <div className="text-center mb-6">
                  <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#1F1F1F] dark:text-[#F5EFE6]">
                    {t('admin.login.badge')}
                  </h1>
                  <p className="text-sm text-[#6B6259] dark:text-[#A9A197] mt-1.5">
                    {t('admin.login.subtitle')}
                  </p>
                </div>

                {/* Success banner after password reset */}
                {statusNoticeKey && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="flex items-start gap-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                  >
                    <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                    <span>{t(statusNoticeKey)}</span>
                  </motion.div>
                )}

                {/* Session expired banner */}
                {showExpiredBanner && !error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                  >
                    {t('admin.login.sessionExpired')}
                  </motion.div>
                )}

                {/* Lockout timer banner */}
                {lockoutSeconds > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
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
                  </motion.div>
                )}

                {/* Server / Auth Error Banner */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="flex items-start gap-2.5 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-3.5 rounded-xl mb-5 text-sm font-medium"
                  >
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <div>
                      <p>{error}</p>
                      {remainingAttempts !== null && remainingAttempts > 0 && remainingAttempts <= 3 && (
                        <p className="text-xs mt-1 text-red-500/90 dark:text-red-300/80">
                          {t('admin.login.attemptsRemaining', { count: remainingAttempts })}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                <form noValidate className="space-y-4" onSubmit={handleLoginSubmit}>
                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2] mb-1.5"
                    >
                      {t('admin.login.emailLabel')}
                    </label>
                    <div className="relative">
                      <Mail
                        size={18}
                        className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                          touched.email && fieldErrors.email
                            ? 'text-red-500'
                            : 'text-gray-400 dark:text-[#8E857B]'
                        }`}
                      />
                      <input
                        id="admin-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={handleEmailChange}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, email: true }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: validateEmailField(email),
                          }));
                        }}
                        aria-invalid={Boolean(touched.email && fieldErrors.email)}
                        aria-describedby={touched.email && fieldErrors.email ? 'admin-email-error' : undefined}
                        className={`w-full pl-10 pr-10 py-3 bg-[#FAF8F5] dark:bg-[#241F1B] border rounded-xl text-[#1F1F1F] dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] focus:outline-none focus:ring-2 transition-all ${
                          touched.email && fieldErrors.email
                            ? 'border-red-400 dark:border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-[#E2D8CC] dark:border-white/10 focus:border-[#C8A97E] focus:ring-[#C8A97E]/25'
                        }`}
                        placeholder={t('admin.login.emailPlaceholder')}
                      />
                      {email && (
                        <button
                          type="button"
                          onClick={() => {
                            setEmail('');
                            if (touched.email) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                email: 'emailRequired',
                              }));
                            }
                          }}
                          aria-label="Clear email"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-dark dark:hover:text-[#F5EFE6] p-1"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                    {touched.email && fieldErrors.email && (
                      <p
                        id="admin-email-error"
                        className="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium"
                      >
                        {t(`admin.login.validation.${fieldErrors.email}`)}
                      </p>
                    )}
                  </div>

                  {/* Password Field with Eye Icon + Caps Lock */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2]"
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
                        className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
                          touched.password && fieldErrors.password
                            ? 'text-red-500'
                            : 'text-gray-400 dark:text-[#8E857B]'
                        }`}
                      />
                      <input
                        id="admin-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={handlePasswordChange}
                        onBlur={() => {
                          setTouched((prev) => ({ ...prev, password: true }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: validatePasswordField(password),
                          }));
                        }}
                        onKeyDown={handlePasswordKeyState}
                        onKeyUp={handlePasswordKeyState}
                        aria-invalid={Boolean(touched.password && fieldErrors.password)}
                        aria-describedby={
                          touched.password && fieldErrors.password ? 'admin-password-error' : undefined
                        }
                        className={`w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#241F1B] border rounded-xl text-[#1F1F1F] dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] focus:outline-none focus:ring-2 transition-all ${
                          touched.password && fieldErrors.password
                            ? 'border-red-400 dark:border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-[#E2D8CC] dark:border-white/10 focus:border-[#C8A97E] focus:ring-[#C8A97E]/25'
                        }`}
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
                    {touched.password && fieldErrors.password && (
                      <p
                        id="admin-password-error"
                        className="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium"
                      >
                        {t(`admin.login.validation.${fieldErrors.password}`)}
                      </p>
                    )}
                  </div>

                  {/* Remember Me + Forgot Password */}
                  <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        id="admin-remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 dark:border-white/20 accent-[#5D4037] dark:accent-[#C8A97E]"
                      />
                      <span className="text-xs sm:text-sm text-[#574E45] dark:text-[#C8BFB4] whitespace-nowrap">
                        {t('admin.login.rememberMe')}
                      </span>
                    </label>

                    <button
                      type="button"
                      onClick={openForgotPasswordFlow}
                      className="text-xs sm:text-sm font-semibold text-[#5D4037] dark:text-[#C8A97E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t('admin.login.forgotPasswordLink')}
                    </button>
                  </div>

                  {/* Primary Login Button */}
                  <button
                    type="submit"
                    disabled={loading || googleLoading || lockoutSeconds > 0}
                    className="w-full bg-[#5D4037] hover:bg-[#1F1F1F] dark:bg-[#C8A97E] dark:text-[#1F1F1F] dark:hover:bg-[#F5EFE6] text-white py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-[#5D4037]/20 dark:shadow-[#C8A97E]/10 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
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

                {/* "or" Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-[#E6DDD2] dark:border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase tracking-widest">
                    <span className="px-3 bg-white dark:bg-[#1B1714] text-gray-400 dark:text-[#8E857B] font-semibold">
                      {t('admin.login.orContinueWith')}
                    </span>
                  </div>
                </div>

                {/* Continue with Google Button */}
                <GoogleSignInButton
                  googleClientId={authConfig.googleClientId}
                  disabled={loading || lockoutSeconds > 0}
                  loading={googleLoading}
                  onCredential={handleGoogleCredential}
                  onUnconfiguredClick={handleUnconfiguredGoogleClick}
                  onScriptError={(msg) => setError(msg)}
                />

                {showGoogleSetupNotice && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="mt-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-700/40 text-amber-800 dark:text-amber-200 text-xs leading-relaxed"
                  >
                    {t('admin.login.googleSetupRequired')}
                  </motion.div>
                )}

                <div className="mt-6 pt-5 border-t border-[#F0EAE1] dark:border-white/10 flex items-center justify-center gap-2 text-[11px] text-gray-400 dark:text-[#7D746A]">
                  <ShieldCheck size={14} className="text-[#C8A97E] shrink-0" />
                  <span>{t('admin.login.securityFooter')}</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="forgot-view"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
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
                    <div
                      key={step}
                      className={`h-1.5 w-full rounded-full transition-colors ${
                        forgotStep >= step ? 'bg-[#C8A97E]' : 'bg-gray-200 dark:bg-white/10'
                      }`}
                    />
                  ))}
                </div>

                <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#C8A97E]/15 text-[#5D4037] dark:text-[#C8A97E] flex items-center justify-center mb-4">
                    <KeyRound size={22} />
                  </div>
                  <h1 className="text-2xl font-heading font-bold text-[#1F1F1F] dark:text-[#F5EFE6]">
                    {t('admin.login.forgot.title')}
                  </h1>
                  <p className="text-sm text-[#6B6259] dark:text-[#A9A197] mt-1.5">
                    {forgotStep === 1 && t('admin.login.forgot.step1Subtitle')}
                    {forgotStep === 2 &&
                      t('admin.login.forgot.step2Subtitle', {
                        email: maskedEmail || forgotIdentifier,
                      })}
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

                {/* Step 1: Enter Email */}
                {forgotStep === 1 && (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-identifier"
                        className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2] mb-1.5"
                      >
                        {t('admin.login.emailLabel')}
                      </label>
                      <div className="relative">
                        <Mail
                          size={18}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
                        />
                        <input
                          id="forgot-identifier"
                          type="email"
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder={t('admin.login.emailPlaceholder')}
                          className="w-full pl-10 pr-4 py-3 bg-[#FAF8F5] dark:bg-[#241F1B] border border-[#E2D8CC] dark:border-white/10 text-[#1F1F1F] dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-[#C8A97E] focus:ring-2 focus:ring-[#C8A97E]/25"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full bg-[#5D4037] hover:bg-[#1F1F1F] dark:bg-[#C8A97E] dark:text-[#1F1F1F] dark:hover:bg-[#F5EFE6] text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                      <span>{t('admin.login.forgot.sendCode')}</span>
                    </button>
                  </form>
                )}

                {/* Step 2: 6-Digit OTP Verification */}
                {forgotStep === 2 && (
                  <form onSubmit={handleVerifyOtp} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2] mb-2.5">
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
                            className="h-12 sm:h-14 text-center text-lg sm:text-xl font-mono font-bold bg-[#FAF8F5] dark:bg-[#241F1B] border border-[#E2D8CC] dark:border-white/15 rounded-xl text-[#1F1F1F] dark:text-[#F5EFE6] focus:outline-none focus:border-[#C8A97E] focus:ring-2 focus:ring-[#C8A97E]/25 transition-all"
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
                        className="font-semibold text-[#5D4037] dark:text-[#C8A97E] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                      >
                        {resendSeconds > 0
                          ? t('admin.login.forgot.resendIn', { seconds: resendSeconds })
                          : t('admin.login.forgot.resendCode')}
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading || otpValue.length !== OTP_LENGTH}
                      className="w-full bg-[#5D4037] hover:bg-[#1F1F1F] dark:bg-[#C8A97E] dark:text-[#1F1F1F] dark:hover:bg-[#F5EFE6] text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                      <span>{t('admin.login.forgot.verifyCode')}</span>
                    </button>
                  </form>
                )}

                {/* Step 3: Create New Strong Password */}
                {forgotStep === 3 && (
                  <form onSubmit={handleCompleteReset} className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-new-password"
                        className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2] mb-1.5"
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
                          className="w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#241F1B] border border-[#E2D8CC] dark:border-white/10 text-[#1F1F1F] dark:text-[#F5EFE6] rounded-xl focus:outline-none focus:border-[#C8A97E] focus:ring-2 focus:ring-[#C8A97E]/25"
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
                        className="block text-sm font-medium text-[#3D352E] dark:text-[#D4CCC2] mb-1.5"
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
                          className="w-full pl-10 pr-11 py-3 bg-[#FAF8F5] dark:bg-[#241F1B] border border-[#E2D8CC] dark:border-white/10 text-[#1F1F1F] dark:text-[#F5EFE6] rounded-xl focus:outline-none focus:border-[#C8A97E] focus:ring-2 focus:ring-[#C8A97E]/25"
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
                      className="w-full bg-[#5D4037] hover:bg-[#1F1F1F] dark:bg-[#C8A97E] dark:text-[#1F1F1F] dark:hover:bg-[#F5EFE6] text-white py-3.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {forgotLoading && <Loader2 size={18} className="animate-spin" />}
                      <span>{t('admin.login.forgot.updatePassword')}</span>
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Bottom Subtle Copyright */}
      <footer className="relative z-10 text-center text-[11px] text-gray-400 dark:text-[#7D746A]">
        &copy; {new Date().getFullYear()} R.S. Vishwakarma &amp; Company
      </footer>
    </div>
  );
};

export default AdminLogin;
