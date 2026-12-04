import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../context/LanguageContext';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitch from '../../components/ui/LanguageSwitch';

const AdminLogin = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminInfo', JSON.stringify(data));
        window.location.href = '/admin/dashboard';
      } else {
        setError(data.message || t('admin.login.loginFailed'));
      }
    } catch (err) {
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
        <div className="text-center mb-10">
          <h2 className="text-3xl font-heading font-bold text-dark dark:text-[#F5EFE6]">{t('admin.login.badge')}</h2>
          <p className="text-gray-500 dark:text-[#A9A197] mt-2">{t('admin.login.subtitle')}</p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-950/50 border border-transparent dark:border-red-800/50 text-red-600 dark:text-red-300 p-4 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2">{t('admin.login.emailLabel')}</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-bg dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-lg focus:outline-none focus:border-accent transition-colors" 
              placeholder={t('admin.login.emailPlaceholder')} 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-[#D4CCC2] mb-2">{t('admin.login.passwordLabel')}</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-bg dark:bg-[#241F1B] border border-gray-200 dark:border-white/10 text-dark dark:text-[#F5EFE6] placeholder:text-gray-400 dark:placeholder:text-[#8E857B] rounded-lg focus:outline-none focus:border-accent transition-colors" 
              placeholder="••••••••" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary dark:bg-accent text-white dark:text-dark py-4 rounded-lg font-medium hover:bg-dark dark:hover:bg-white transition-colors disabled:opacity-70"
          >
            {loading ? t('admin.login.signingIn') : t('admin.login.signIn')}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AdminLogin;

