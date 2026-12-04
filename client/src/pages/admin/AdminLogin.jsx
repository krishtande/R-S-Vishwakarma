import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitch from '../../components/ui/LanguageSwitch';

const AdminLogin = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    searchParams.get('expired') === '1' ? t('admin.login.sessionExpired') : ''
  );
  const [loading, setLoading] = useState(false);

  // If already authenticated via active HttpOnly session cookie, go straight to dashboard
  useEffect(() => {
    let active = true;
    fetch('/api/auth/verify', { credentials: 'include' })
      .then((res) => {
        if (active && res.ok) {
          navigate('/admin/dashboard', { replace: true });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError(data.message || t('admin.login.loginFailed'));
      }
    } catch {
      setError(t('admin.login.networkError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      <div className="fixed top-5 right-5 flex items-center gap-2 z-20">
        <ThemeToggle isSolid />
        <LanguageSwitch isSolid />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white dark:bg-[#1B1714] p-8 rounded-2xl shadow-xl dark:shadow-black/50 border border-gray-100 dark:border-white/10"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mx-auto mb-4">
            <Lock size={22} />
          </div>
          <h2 className="text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6]">
            {t('admin.login.badge')}
          </h2>
          <p className="text-gray-500 dark:text-[#A9A197] mt-2 text-sm">
            {t('admin.login.subtitle')}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/50 text-red-600 dark:text-red-300 p-4 rounded-xl mb-6 text-sm font-medium"
          >
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="admin-username"
              className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2"
            >
              {t('admin.login.usernameLabel')}
            </label>
            <div className="relative">
              <User
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#8E857B] pointer-events-none"
              />
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-bg dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-accent transition-colors"
                placeholder={t('admin.login.usernamePlaceholder')}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2"
            >
              {t('admin.login.passwordLabel')}
            </label>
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
                className="w-full pl-10 pr-11 py-3 bg-bg dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-xl focus:outline-none focus:border-accent transition-colors"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-4 rounded-xl font-semibold hover:bg-dark dark:hover:bg-white transition-colors disabled:opacity-70 cursor-pointer"
          >
            {loading ? t('admin.login.signingIn') : t('admin.login.signIn')}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
