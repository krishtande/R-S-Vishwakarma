import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

const ThemeToggle = ({ isSolid = true, variant = 'icon' }) => {
  const { isDark, setTheme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  if (variant === 'drawer') {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#241F1B] border border-gray-200 dark:border-white/10">
        <div className="flex items-center gap-2 text-sm font-medium text-dark dark:text-[#F5EFE6]">
          {isDark ? (
            <Moon size={17} className="text-accent shrink-0" />
          ) : (
            <Sun size={17} className="text-primary dark:text-accent shrink-0" />
          )}
          <span>{t('common.themeLabel')}</span>
        </div>
        <div
          role="group"
          aria-label={t('common.themeLabel')}
          className="inline-flex items-center rounded-full bg-white dark:bg-[#161311] p-1 border border-gray-200 dark:border-white/10 shadow-xs"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={!isDark}
            title={t('common.switchToLight')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              !isDark
                ? 'bg-primary text-white shadow-xs'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <Sun size={12} />
            {t('common.lightMode')}
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={isDark}
            title={t('common.switchToDark')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              isDark
                ? 'bg-accent text-dark shadow-xs'
                : 'text-text hover:text-primary'
            }`}
          >
            <Moon size={12} />
            {t('common.darkMode')}
          </button>
        </div>
      </div>
    );
  }

  const label = isDark ? t('common.switchToLight') : t('common.switchToDark');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className={`w-8 h-8 min-[360px]:w-9 min-[360px]:h-9 rounded-full flex items-center justify-center border transition-all duration-300 shrink-0 cursor-pointer ${
        isSolid
          ? 'bg-bg/90 dark:bg-[#241F1B] border-gray-200 dark:border-white/15 text-dark dark:text-accent hover:border-accent hover:bg-white dark:hover:bg-[#2E2722] shadow-xs'
          : 'bg-dark/35 backdrop-blur-md border-white/25 text-white hover:bg-white/20'
      }`}
    >
      {isDark ? <Sun size={16} className="text-accent" /> : <Moon size={16} />}
    </button>
  );
};

export default ThemeToggle;
