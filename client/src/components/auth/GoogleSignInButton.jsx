import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export const GoogleMarkIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

let gsiScriptPromise = null;
const loadGoogleGsiScript = () => {
  if (typeof window === 'undefined') return Promise.reject(new Error('No browser window'));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gsiScriptPromise) return gsiScriptPromise;

  gsiScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error('Failed to load Google Sign-In SDK'));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
};

const GoogleSignInButton = ({
  googleClientId = '',
  disabled = false,
  loading = false,
  onCredential,
  onUnconfiguredClick,
  onScriptError,
}) => {
  const { isDark } = useTheme();
  const { t, language } = useLanguage();
  const buttonHostRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  const [sdkReady, setSdkReady] = useState(false);
  const cleanClientId = String(googleClientId || '').trim();
  const isConfigured = Boolean(cleanClientId);

  useEffect(() => {
    if (!isConfigured) {
      setSdkReady(false);
      return;
    }

    let cancelled = false;

    loadGoogleGsiScript()
      .then(() => {
        if (cancelled || !window.google?.accounts?.id || !buttonHostRef.current) return;

        window.google.accounts.id.initialize({
          client_id: cleanClientId,
          callback: (response) => {
            if (response?.credential) {
              onCredentialRef.current?.(response.credential);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        buttonHostRef.current.innerHTML = '';
        const hostWidth = Math.max(240, Math.min(400, buttonHostRef.current.offsetWidth || 360));
        window.google.accounts.id.renderButton(buttonHostRef.current, {
          type: 'standard',
          theme: isDark ? 'filled_black' : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'center',
          width: hostWidth,
          locale: language === 'hi' ? 'hi' : 'en',
        });

        setSdkReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setSdkReady(false);
          onScriptError?.(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isConfigured, cleanClientId, isDark, language, onScriptError]);

  if (isConfigured) {
    return (
      <div className="relative w-full">
        {loading && (
          <div className="absolute inset-0 z-10 rounded-xl bg-white/85 dark:bg-[#1B1714]/85 backdrop-blur-[1px] flex items-center justify-center gap-2 text-sm font-medium text-dark dark:text-[#F5EFE6]">
            <Loader2 size={16} className="animate-spin text-accent" />
            <span>{t('admin.login.googleSigningIn')}</span>
          </div>
        )}
        <div
          ref={buttonHostRef}
          className={`w-full flex items-center justify-center min-h-[44px] ${
            disabled ? 'pointer-events-none opacity-60' : ''
          }`}
        />
        {!sdkReady && !loading && (
          <button
            type="button"
            disabled
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#221D19] text-sm font-semibold text-gray-500 dark:text-[#D4CCC2]"
          >
            <Loader2 size={16} className="animate-spin text-accent" />
            <span>{t('admin.login.googleLoadingSdk')}</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onUnconfiguredClick}
      className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#241F1B] hover:bg-gray-50 dark:hover:bg-[#2E2722] text-dark dark:text-[#F5EFE6] text-sm font-semibold transition-all shadow-xs hover:shadow-sm cursor-pointer disabled:opacity-60"
    >
      <GoogleMarkIcon />
      <span>{t('admin.login.continueWithGoogle')}</span>
    </button>
  );
};

export default GoogleSignInButton;
