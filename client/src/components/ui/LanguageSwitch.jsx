import { Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const LanguageSwitch = ({ isSolid = true, variant = 'pill' }) => {
  const { language, setLanguage, t } = useLanguage();

  if (variant === 'drawer') {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#241F1B] border border-gray-200 dark:border-white/10">
        <div className="flex items-center gap-2 text-sm font-medium text-dark dark:text-[#F5EFE6]">
          <Globe size={17} className="text-primary dark:text-accent shrink-0" />
          <span>{t('nav.languageLabel')}</span>
        </div>
        <div
          role="group"
          aria-label={t('nav.languageLabel')}
          className="inline-flex items-center rounded-full bg-white dark:bg-[#161311] p-1 border border-gray-200 dark:border-white/10 shadow-xs"
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            aria-pressed={language === 'en'}
            title={t('common.switchToEnglish')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              language === 'en'
                ? 'bg-primary dark:bg-accent text-white dark:text-dark shadow-xs'
                : 'text-text dark:text-gray-300 hover:text-primary dark:hover:text-white'
            }`}
          >
            {t('common.english')}
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            aria-pressed={language === 'hi'}
            title={t('common.switchToHindi')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
              language === 'hi'
                ? 'bg-primary dark:bg-accent text-white dark:text-dark shadow-xs'
                : 'text-text dark:text-gray-300 hover:text-primary dark:hover:text-white'
            }`}
          >
            {t('common.hindi')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('nav.languageLabel')}
      className={`inline-flex items-center gap-0.5 rounded-full p-0.5 border transition-all duration-300 shrink-0 ${
        isSolid
          ? 'bg-bg/90 dark:bg-[#241F1B] border-gray-200 dark:border-white/15 text-dark dark:text-[#F5EFE6] shadow-xs'
          : 'bg-dark/35 backdrop-blur-md border-white/25 text-white'
      }`}
    >
      <Globe
        size={13}
        className={`ml-1.5 mr-0.5 shrink-0 hidden sm:block ${
          isSolid ? 'text-primary dark:text-accent' : 'text-accent'
        }`}
      />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        title={t('common.switchToEnglish')}
        className={`px-1.5 min-[360px]:px-2 py-1 rounded-full text-[10px] min-[360px]:text-[11px] font-bold tracking-wide transition-all duration-200 whitespace-nowrap ${
          language === 'en'
            ? isSolid
              ? 'bg-primary dark:bg-accent text-white dark:text-dark shadow-xs'
              : 'bg-white text-dark shadow-xs'
            : isSolid
              ? 'text-text dark:text-gray-300 hover:text-primary dark:hover:text-white'
              : 'text-white/85 hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        aria-pressed={language === 'hi'}
        title={t('common.switchToHindi')}
        className={`px-1.5 min-[360px]:px-2 py-1 rounded-full text-[10px] min-[360px]:text-[11px] font-bold transition-all duration-200 whitespace-nowrap ${
          language === 'hi'
            ? isSolid
              ? 'bg-primary dark:bg-accent text-white dark:text-dark shadow-xs'
              : 'bg-white text-dark shadow-xs'
            : isSolid
              ? 'text-text dark:text-gray-300 hover:text-primary dark:hover:text-white'
              : 'text-white/85 hover:text-white'
        }`}
      >
        हिं
      </button>
    </div>
  );
};

export default LanguageSwitch;
